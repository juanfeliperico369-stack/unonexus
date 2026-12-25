package main

import (
	"path/filepath"
	"runtime"
	"syscall"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
	"github.com/jchv/go-webview2/webviewloader"
)

var user32 = syscall.NewLazyDLL("user32.dll")

// Windows: WebView2, que ya viene en Windows 11 y en los Windows 10 al día. Si no está, responde false.
func ventana(dir, casa string) bool {
	if v, err := webviewloader.GetInstalledVersion(); err != nil || v == "" {
		return false
	}
	runtime.LockOSThread()
	if p := user32.NewProc("SetProcessDpiAwarenessContext"); p.Find() == nil {
		p.Call(^uintptr(3)) // nitidez en cada pantalla (-4: por monitor, v2)
	}
	// 1280×820 a la escala de la pantalla, sin pasar nunca del 92 % de lo que hay
	medir := func(k uintptr) uint { v, _, _ := user32.NewProc("GetSystemMetrics").Call(k); return uint(v) }
	escala := uint(96)
	if p := user32.NewProc("GetDpiForSystem"); p.Find() == nil {
		v, _, _ := p.Call()
		escala = uint(v)
	}
	ancho, alto := min(1280*escala/96, medir(0)*92/100), min(820*escala/96, medir(1)*86/100)
	w := webview2.NewWithOptions(webview2.WebViewOptions{AutoFocus: true, DataPath: filepath.Join(casa, "ventana"),
		WindowOptions: webview2.WindowOptions{Title: titulo, Width: ancho, Height: alto, IconId: 1, Center: true}})
	if w == nil {
		return false
	}
	h := uintptr(w.Window())
	llena := false
	var antes [4]int32
	estilo := ^uintptr(15) // GWL_STYLE (-16)
	completa := func() {
		mover := user32.NewProc("SetWindowPos")
		if !llena {
			user32.NewProc("GetWindowRect").Call(h, uintptr(unsafe.Pointer(&antes)))
			var mi struct {
				Tam            uint32
				Monitor, Libre [4]int32
				Marca          uint32
			}
			mi.Tam = uint32(unsafe.Sizeof(mi))
			mon, _, _ := user32.NewProc("MonitorFromWindow").Call(h, 2)
			user32.NewProc("GetMonitorInfoW").Call(mon, uintptr(unsafe.Pointer(&mi)))
			user32.NewProc("SetWindowLongPtrW").Call(h, estilo, 0x90000000) // sin borde y visible
			mover.Call(h, 0, uintptr(mi.Monitor[0]), uintptr(mi.Monitor[1]), uintptr(mi.Monitor[2]-mi.Monitor[0]), uintptr(mi.Monitor[3]-mi.Monitor[1]), 0x20)
		} else {
			user32.NewProc("SetWindowLongPtrW").Call(h, estilo, 0x10CF0000)
			mover.Call(h, 0, uintptr(antes[0]), uintptr(antes[1]), uintptr(antes[2]-antes[0]), uintptr(antes[3]-antes[1]), 0x20)
		}
		llena = !llena
	}
	w.Bind("nexusPuente", func(m string) { w.Dispatch(func() { atender(m, completa, func() { w.Dispatch(w.Destroy) }) }) })
	w.Init(puente("window.nexusPuente(m)"))
	w.SetSize(360, 560, webview2.HintMin)
	w.Navigate(dir)
	w.Run()
	return true
}

func abrirFuera(u string) {
	syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW").Call(0, uintptr(unsafe.Pointer(syscall.StringToUTF16Ptr("open"))), uintptr(unsafe.Pointer(syscall.StringToUTF16Ptr(u))), 0, 0, 1)
}
