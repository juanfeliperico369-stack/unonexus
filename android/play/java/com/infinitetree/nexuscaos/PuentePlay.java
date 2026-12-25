package com.infinitetree.nexuscaos;

import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebView;

/** Puente "NexusPuente": lo que el juego (src/juego.js) le puede pedir a Google Play. Todo se valida antes de usarse. */
public class PuentePlay {
    final ActividadPlay act;
    final WebView web;
    final Tienda tienda;
    final Anuncios anuncios;
    private volatile boolean viva = true;

    PuentePlay(ActividadPlay a, WebView w) { act = a; web = w; tienda = new Tienda(this); anuncios = new Anuncios(this); }

    void cerrar() { viva = false; tienda.cerrar(); anuncios.cerrar(); }

    /** Corre algo en el hilo de la pantalla, solo si la app sigue abierta. */
    void enPantalla(Runnable r) { act.runOnUiThread(() -> { if (viva && !act.isFinishing()) r.run(); }); }

    /** Llama al juego. Los datos siempre van citados como JSON. */
    void juego(String js, ValueCallback<String> alVolver) { enPantalla(() -> web.evaluateJavascript(js, alVolver)); }

    @JavascriptInterface public void comprar(String sku) { if (Tienda.valido(sku)) enPantalla(() -> tienda.comprar(sku)); }
    @JavascriptInterface public void restaurar() { enPantalla(() -> tienda.restaurar(true)); }
    @JavascriptInterface public void preparar() { enPantalla(anuncios::preparar); }
    /** false = no hay anuncio listo: el juego muestra su propia página de descanso. */
    @JavascriptInterface public boolean anuncio(int nivel) { return anuncios.mostrar(); }
    @JavascriptInterface public boolean pidePrivacidad() { return anuncios.pidePrivacidad(); }
    @JavascriptInterface public void privacidad() { enPantalla(anuncios::privacidad); }
}
