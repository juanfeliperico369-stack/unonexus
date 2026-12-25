package main

import (
	"os"
	"os/exec"
	"runtime"

	"github.com/ebitengine/purego"
)

// Linux: GTK 3 y WebKitGTK, que se buscan en el equipo al abrir. Si no están, responde false.
func ventana(dir, _ string) (bien bool) {
	defer func() {
		if recover() != nil {
			bien = false
		}
	}()
	if os.Getenv("DISPLAY") == "" && os.Getenv("WAYLAND_DISPLAY") == "" {
		return false
	}
	lib := func(nombres ...string) uintptr {
		for _, n := range nombres {
			if h, err := purego.Dlopen(n, purego.RTLD_LAZY|purego.RTLD_GLOBAL); err == nil {
				return h
			}
		}
		return 0
	}
	if os.Getenv("WEBKIT_DISABLE_DMABUF_RENDERER") == "" {
		os.Setenv("WEBKIT_DISABLE_DMABUF_RENDERER", "1") // con algunas tarjetas NVIDIA la ventana saldría vacía
	}
	gtk, web := lib("libgtk-3.so.0"), lib("libwebkit2gtk-4.1.so.0", "libwebkit2gtk-4.0.so.37")
	jsc, gob := lib("libjavascriptcoregtk-4.1.so.0", "libjavascriptcoregtk-4.0.so.18"), lib("libgobject-2.0.so.0")
	glib := lib("libglib-2.0.so.0")
	if gtk == 0 || web == 0 || jsc == 0 || gob == 0 || glib == 0 {
		return false
	}
	runtime.LockOSThread()
	var (
		prgname, setTitle, evIcon              func(any0 uintptr, s string)
		gPrg                                   func(string)
		initOk                                 func(uintptr, uintptr) bool
		ventanaNueva                           func(int32) uintptr
		tam                                    func(uintptr, int32, int32)
		meter                                  func(uintptr, uintptr)
		ver, gmain, quit, llenar, vaciar, idle uintptr
		webNueva                               func() uintptr
		gestor, ajustes, valor                 func(uintptr) uintptr
		registrar                              func(uintptr, string) bool
		guion                                  func(src string, marcos, cuando int32, a, b uintptr) uintptr
		agregar                                func(uintptr, uintptr)
		gesto                                  func(uintptr, bool)
		conectar                               func(uintptr, string, uintptr, uintptr, uintptr, int32) uint64
		texto                                  func(uintptr) string
		cargar                                 func(uintptr, string)
	)
	_ = evIcon
	f := func(p any, h uintptr, n string) { purego.RegisterLibFunc(p, h, n) }
	d := func(h uintptr, n string) uintptr {
		s, err := purego.Dlsym(h, n)
		if err != nil {
			panic(err)
		}
		return s
	}
	f(&gPrg, glib, "g_set_prgname")
	f(&prgname, gtk, "gtk_window_set_icon_name")
	f(&setTitle, gtk, "gtk_window_set_title")
	f(&initOk, gtk, "gtk_init_check")
	f(&ventanaNueva, gtk, "gtk_window_new")
	f(&tam, gtk, "gtk_window_set_default_size")
	f(&meter, gtk, "gtk_container_add")
	f(&webNueva, web, "webkit_web_view_new")
	f(&gestor, web, "webkit_web_view_get_user_content_manager")
	f(&ajustes, web, "webkit_web_view_get_settings")
	f(&registrar, web, "webkit_user_content_manager_register_script_message_handler")
	f(&guion, web, "webkit_user_script_new")
	f(&agregar, web, "webkit_user_content_manager_add_script")
	f(&gesto, web, "webkit_settings_set_media_playback_requires_user_gesture")
	f(&valor, web, "webkit_javascript_result_get_js_value")
	f(&texto, jsc, "jsc_value_to_string")
	f(&cargar, web, "webkit_web_view_load_uri")
	f(&conectar, gob, "g_signal_connect_data")
	ver, gmain, quit = d(gtk, "gtk_widget_show_all"), d(gtk, "gtk_main"), d(gtk, "gtk_main_quit")
	llenar, vaciar, idle = d(gtk, "gtk_window_fullscreen"), d(gtk, "gtk_window_unfullscreen"), d(glib, "g_idle_add")

	gPrg("NexusCaos") // también es la carpeta donde WebKit guarda la partida: ~/.local/share/NexusCaos
	if !initOk(0, 0) {
		return false
	}
	v := ventanaNueva(0)
	setTitle(v, titulo)
	prgname(v, "nexus-caos")
	tam(v, 1280, 820)
	w := webNueva()
	gesto(ajustes(w), false)
	g := gestor(w)
	llena := false
	salir := purego.NewCallback(func(uintptr) uintptr { purego.SyscallN(quit); return 0 })
	conectar(g, "script-message-received::nexus", purego.NewCallback(func(_, r, _ uintptr) uintptr {
		atender(texto(valor(r)), func() {
			if llena = !llena; llena {
				purego.SyscallN(llenar, v)
			} else {
				purego.SyscallN(vaciar, v)
			}
		}, func() { purego.SyscallN(idle, salir, 0) })
		return 0
	}), 0, 0, 0)
	registrar(g, "nexus")
	agregar(g, guion(puente("window.webkit.messageHandlers.nexus.postMessage(m)"), 1, 0, 0, 0))
	conectar(v, "destroy", quit, 0, 0, 0)
	meter(v, w)
	cargar(w, dir)
	purego.SyscallN(ver, v)
	purego.SyscallN(gmain)
	return true
}

func abrirFuera(u string) { exec.Command("xdg-open", u).Start() }
