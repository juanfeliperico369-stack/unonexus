package main

import (
	"os/exec"
	"runtime"
	"unsafe"

	"github.com/ebitengine/purego"
	"github.com/ebitengine/purego/objc"
)

type punto struct{ X, Y float64 }
type cuadro struct{ Origen, Tam punto }

func init() { runtime.LockOSThread() } // Cocoa solo trabaja en el hilo principal

func sel(n string) objc.SEL  { return objc.RegisterName(n) }
func clase(n string) objc.ID { return objc.ID(objc.GetClass(n)) }
func texto(s string) objc.ID { return clase("NSString").Send(sel("stringWithUTF8String:"), s+"\x00") }

// Responde a un bloque que entregó el sistema: su función está en el tercer campo
func responder(b objc.ID, v uintptr) {
	purego.SyscallN(*(*uintptr)(unsafe.Pointer(uintptr(b) + 16)), uintptr(b), v)
}

// Mac: WKWebView, que viene con el sistema.
func ventana(dir, casa string) (bien bool) {
	defer func() {
		if recover() != nil {
			bien = false
		}
	}()
	for _, m := range []string{"Cocoa", "WebKit"} {
		if _, err := purego.Dlopen("/System/Library/Frameworks/"+m+".framework/"+m, purego.RTLD_LAZY|purego.RTLD_GLOBAL); err != nil {
			return false
		}
	}
	clase("NSAutoreleasePool").Send(sel("new"))
	app := clase("NSApplication").Send(sel("sharedApplication"))
	app.Send(sel("setActivationPolicy:"), 0)

	var v objc.ID
	pregunta := func(m objc.ID, dos bool) uintptr {
		a := clase("NSAlert").Send(sel("new"))
		a.Send(sel("setMessageText:"), texto(titulo))
		a.Send(sel("setInformativeText:"), m)
		a.Send(sel("addButtonWithTitle:"), texto("OK"))
		if dos {
			a.Send(sel("addButtonWithTitle:"), texto("✕"))
		}
		if objc.Send[int](a, sel("runModal")) == 1000 {
			return 1
		}
		return 0
	}
	delegado, err := objc.RegisterClass("NexusDelegado", objc.GetClass("NSObject"), nil, nil, []objc.MethodDef{
		{Cmd: sel("applicationShouldTerminateAfterLastWindowClosed:"), Fn: func(_ objc.ID, _ objc.SEL, _ objc.ID) bool { return true }},
		{Cmd: sel("applicationDidFinishLaunching:"), Fn: func(_ objc.ID, _ objc.SEL, _ objc.ID) { app.Send(sel("activateIgnoringOtherApps:"), true) }},
		{Cmd: sel("userContentController:didReceiveScriptMessage:"), Fn: func(yo objc.ID, _ objc.SEL, _, m objc.ID) {
			s := m.Send(sel("body"))
			if !objc.Send[bool](s, sel("isKindOfClass:"), objc.GetClass("NSString")) {
				return
			}
			atender(objc.Send[string](s, sel("UTF8String")), func() { v.Send(sel("toggleFullScreen:"), 0) }, func() {
				yo.Send(sel("performSelectorOnMainThread:withObject:waitUntilDone:"), sel("salir:"), 0, false)
			})
		}},
		{Cmd: sel("salir:"), Fn: func(_ objc.ID, _ objc.SEL, _ objc.ID) { app.Send(sel("terminate:"), 0) }},
		{Cmd: sel("webView:runJavaScriptAlertPanelWithMessage:initiatedByFrame:completionHandler:"), Fn: func(_ objc.ID, _ objc.SEL, _, m, _, b objc.ID) { pregunta(m, false); responder(b, 0) }},
		{Cmd: sel("webView:runJavaScriptConfirmPanelWithMessage:initiatedByFrame:completionHandler:"), Fn: func(_ objc.ID, _ objc.SEL, _, m, _, b objc.ID) { responder(b, pregunta(m, true)) }},
		{Cmd: sel("webView:runOpenPanelWithParameters:initiatedByFrame:completionHandler:"), Fn: func(_ objc.ID, _ objc.SEL, _, _, _, b objc.ID) {
			p := clase("NSOpenPanel").Send(sel("openPanel"))
			if objc.Send[int](p, sel("runModal")) == 1 {
				responder(b, uintptr(p.Send(sel("URLs"))))
			} else {
				responder(b, 0)
			}
		}},
	})
	if err != nil {
		return false
	}
	yo := objc.ID(delegado).Send(sel("new"))
	app.Send(sel("setDelegate:"), yo)

	// Menú: salir, copiar y pegar y pantalla completa
	barra := clase("NSMenu").Send(sel("new"))
	menu := func(nombre string, cosas ...[3]string) {
		m := clase("NSMenu").Send(sel("alloc")).Send(sel("initWithTitle:"), texto(nombre))
		for _, c := range cosas {
			m.Send(sel("addItemWithTitle:action:keyEquivalent:"), texto(c[0]), sel(c[1]), texto(c[2]))
		}
		i := clase("NSMenuItem").Send(sel("new"))
		barra.Send(sel("addItem:"), i)
		i.Send(sel("setSubmenu:"), m)
	}
	menu(titulo, [3]string{"Salir de Nexus Caos", "terminate:", "q"})
	menu("Edición", [3]string{"Cortar", "cut:", "x"}, [3]string{"Copiar", "copy:", "c"}, [3]string{"Pegar", "paste:", "v"}, [3]string{"Seleccionar todo", "selectAll:", "a"})
	menu("Ventana", [3]string{"Pantalla completa", "toggleFullScreen:", "f"}, [3]string{"Minimizar", "performMiniaturize:", "m"})
	app.Send(sel("setMainMenu:"), barra)

	conf := clase("WKWebViewConfiguration").Send(sel("new"))
	conf.Send(sel("setMediaTypesRequiringUserActionForPlayback:"), 0)
	g := conf.Send(sel("userContentController"))
	g.Send(sel("addScriptMessageHandler:name:"), yo, texto("nexus"))
	g.Send(sel("addUserScript:"), clase("WKUserScript").Send(sel("alloc")).Send(sel("initWithSource:injectionTime:forMainFrameOnly:"), texto(puente("window.webkit.messageHandlers.nexus.postMessage(m)")), 0, true))
	r := cuadro{Tam: punto{1280, 820}}
	v = clase("NSWindow").Send(sel("alloc")).Send(sel("initWithContentRect:styleMask:backing:defer:"), r, 15, 2, false)
	v.Send(sel("setTitle:"), texto(titulo))
	v.Send(sel("setContentMinSize:"), punto{360, 560})
	v.Send(sel("setReleasedWhenClosed:"), false)
	w := clase("WKWebView").Send(sel("alloc")).Send(sel("initWithFrame:configuration:"), r, conf)
	w.Send(sel("setUIDelegate:"), yo)
	v.Send(sel("setContentView:"), w)
	v.Send(sel("center"))
	u := clase("NSURL")
	w.Send(sel("loadFileURL:allowingReadAccessToURL:"), u.Send(sel("URLWithString:"), texto(dir)), u.Send(sel("fileURLWithPath:"), texto(casa)))
	v.Send(sel("makeKeyAndOrderFront:"), 0)
	app.Send(sel("run"))
	return true
}

func abrirFuera(u string) { exec.Command("open", u).Start() }
