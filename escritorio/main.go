// Nexus Caos para Windows, Mac y Linux. El juego entero va dentro del programa (index.html): no descarga nada ni abre puertos.
// Lo deja en la carpeta del usuario y lo abre en su propia ventana con el navegador del sistema (Edge viene en Windows;
// en Mac y Linux, Chrome, Edge, Brave o Chromium). Si no hay ninguno, usa el navegador de siempre.
// La partida se guarda en esa carpeta y es del jugador. Solo usa la biblioteca estándar de Go. Se arma con tools/escritorio.sh
package main

import (
	_ "embed"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
)

//go:embed index.html
var juego []byte

func candidatos() []string {
	v := os.Getenv
	switch runtime.GOOS {
	case "windows":
		r := []string{}
		for _, b := range []string{v("ProgramFiles(x86)"), v("ProgramFiles"), v("LocalAppData")} {
			if b != "" {
				r = append(r, b+`\Microsoft\Edge\Application\msedge.exe`, b+`\Google\Chrome\Application\chrome.exe`, b+`\BraveSoftware\Brave-Browser\Application\brave.exe`)
			}
		}
		return r
	case "darwin":
		r := []string{}
		for _, b := range []string{"/Applications", filepath.Join(v("HOME"), "Applications")} {
			for _, a := range []string{"Google Chrome", "Microsoft Edge", "Brave Browser", "Chromium"} {
				r = append(r, filepath.Join(b, a+".app", "Contents", "MacOS", a))
			}
		}
		return r
	}
	return []string{"google-chrome-stable", "google-chrome", "chromium", "chromium-browser", "microsoft-edge-stable", "microsoft-edge", "brave-browser"}
}

func buscar() string {
	if n := os.Getenv("NEXUS_NAVEGADOR"); n != "" {
		return n
	}
	for _, c := range candidatos() {
		if p, err := exec.LookPath(c); err == nil {
			return p
		}
	}
	return ""
}

func abrirNormal(dir string) error {
	switch runtime.GOOS {
	case "windows":
		return exec.Command("rundll32", "url.dll,FileProtocolHandler", dir).Start()
	case "darwin":
		return exec.Command("open", dir).Start()
	}
	return exec.Command("xdg-open", dir).Start()
}

func main() {
	base, err := os.UserConfigDir()
	if err != nil {
		base = os.TempDir()
	}
	casa := filepath.Join(base, "NexusCaos")
	if err := os.MkdirAll(casa, 0o700); err != nil {
		os.Exit(1)
	}
	html := filepath.Join(casa, "index.html")
	if err := os.WriteFile(html, juego, 0o600); err != nil {
		os.Exit(1)
	}
	ruta := filepath.ToSlash(html)
	if ruta[0] != '/' {
		ruta = "/" + ruta
	}
	dir := (&url.URL{Scheme: "file", Path: ruta}).String()
	if n := buscar(); n != "" {
		c := exec.Command(n, append([]string{"--app=" + dir, "--user-data-dir=" + filepath.Join(casa, "perfil"), "--window-size=1280,800", "--class=NexusCaos",
			"--no-first-run", "--no-default-browser-check", "--disable-sync", "--disable-features=Translate", "--autoplay-policy=no-user-gesture-required"}, os.Args[1:]...)...)
		if c.Start() == nil {
			return
		}
	}
	if abrirNormal(dir) != nil {
		os.Exit(1)
	}
}
