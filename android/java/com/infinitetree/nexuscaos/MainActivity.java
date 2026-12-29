package com.infinitetree.nexuscaos;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebResourceRequest;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import java.util.Collections;

/** NEXUS CAOS — contenedor Android: WebView con el juego (assets/index.html) + puentes nativos (Bluetooth y archivos). */
public class MainActivity extends Activity {
    static final int REQ_ARCHIVO = 7, REQ_CAMARA = 8;
    WebView web;
    FrameLayout raiz;
    volatile String bordes = "0,0,0,0";
    boolean enMesa;
    PuenteBT bt;
    ValueCallback<Uri[]> archivoCb;
    PermissionRequest pendiente;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        // Solo en la APK de prueba (nunca en la oficial): deja que tests/celular.js mire la página
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#1c1230"));
        // El juego no es una página: sin rebote, sin barras de desplazamiento ni menú de «copiar» (salvo donde se escribe)
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> web.getHitTestResult().getType() != WebView.HitTestResult.EDIT_TEXT_TYPE);
        raiz = new FrameLayout(this);
        raiz.setBackgroundColor(Color.parseColor("#1c1230"));
        raiz.addView(web, new FrameLayout.LayoutParams(-1, -1));
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        setContentView(raiz);
        escucharAtras();
        raiz.setOnApplyWindowInsetsListener((v, in) -> { medirBordes(in); return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : in.consumeSystemWindowInsets(); });
        raiz.addOnLayoutChangeListener((v, l, t, r, bo, ol, ot, or, ob) -> zonaDeCartas());
        pantallaCompleta();
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);                    // solo para cargar el juego desde assets
        s.setAllowFileAccessFromFileURLs(false);        // seguridad: el juego no puede leer otros archivos
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        if (Build.VERSION.SDK_INT >= 26) s.setSafeBrowsingEnabled(true);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        bt = new PuenteBT(this, web);
        web.addJavascriptInterface(bt, "AndroidBT");
        web.addJavascriptInterface(new Puente(this), "AndroidApp");
        puentes();
        // Seguridad: la WebView solo muestra el juego; cualquier otro enlace (p. ej. WhatsApp) se abre fuera, sin acceso a los puentes
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("file".equals(u.getScheme()) && u.getPath() != null && u.getPath().startsWith("/android_asset/")) return false;
                if ("https".equals(u.getScheme()) || "whatsapp".equals(u.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest r) {
                runOnUiThread(() -> {
                    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) r.grant(r.getResources());
                    else { pendiente = r; requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMARA); }
                });
            }
            @Override
            public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (archivoCb != null) archivoCb.onReceiveValue(null);
                archivoCb = cb;
                try { startActivityForResult(p.createIntent(), REQ_ARCHIVO); } catch (Exception e) { archivoCb = null; return false; }
                return true;
            }
        });
        if (b != null) web.restoreState(b); else web.loadUrl("file:///android_asset/index.html");
    }

    // ---------- pantalla: botones o gestos, muesca, plegables y pantalla dividida ----------
    /** Oculta las barras del sistema, con botones o con gestos; un deslizamiento desde el borde las muestra un momento. */
    @SuppressWarnings("deprecation")
    void pantallaCompleta() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean si) { super.onWindowFocusChanged(si); if (si) pantallaCompleta(); }

    /** Le dice al juego cuánto espacio dejar por lado (en píxeles de la página) y levanta la pantalla cuando sale el teclado. */
    @SuppressWarnings("deprecation")
    void medirBordes(WindowInsets in) {
        float d = getResources().getDisplayMetrics().density;
        int l = 0, t = 0, r = 0, b = 0, teclado = 0;
        if (Build.VERSION.SDK_INT >= 30) {
            android.graphics.Insets s = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            l = s.left; t = s.top; r = s.right; b = s.bottom;
            teclado = in.getInsets(WindowInsets.Type.ime()).bottom;
            // Con gestos la barra es delgada: los botones de abajo se separan un poco para no salirse del juego sin querer
            float nav = in.getInsetsIgnoringVisibility(WindowInsets.Type.navigationBars()).bottom / d;
            if (nav > 0 && nav <= 34) b = Math.max(b, Math.round(12 * d));
        } else if (Build.VERSION.SDK_INT >= 28 && in.getDisplayCutout() != null) {
            android.view.DisplayCutout c = in.getDisplayCutout();
            l = c.getSafeInsetLeft(); t = c.getSafeInsetTop(); r = c.getSafeInsetRight(); b = c.getSafeInsetBottom();
        }
        if (Build.VERSION.SDK_INT < 30) teclado = in.getSystemWindowInsetBottom();
        raiz.setPadding(0, 0, 0, teclado);
        if (teclado > 0) b = 0;
        bordes = Math.round(t / d) + "," + Math.round(r / d) + "," + Math.round(b / d) + "," + Math.round(l / d);
        web.evaluateJavascript("window.NexusBordes&&NexusBordes(" + bordes + ")", null);
    }

    /** En la mesa, el borde de abajo es para las cartas: el gesto de «atrás» queda en el tercio de arriba. */
    void zonaDeCartas() {
        if (Build.VERSION.SDK_INT < 29) return;
        int w = raiz.getWidth(), h = raiz.getHeight();
        raiz.setSystemGestureExclusionRects(enMesa && w > 0 ? Collections.singletonList(new Rect(0, h / 3, w, h)) : Collections.<Rect>emptyList());
    }

    /** Puentes extra de cada tienda (Google Play: android/play). La descarga directa no agrega ninguno. */
    protected void puentes() { }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == REQ_ARCHIVO && archivoCb != null) {
            archivoCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
            archivoCb = null;
        }
        super.onActivityResult(req, res, data);
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        if (req == REQ_CAMARA && pendiente != null) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) pendiente.grant(pendiente.getResources());
            else pendiente.deny();
            pendiente = null;
        }
        super.onRequestPermissionsResult(req, perms, res);
    }

    // Desde Android 13 el gesto de atrás se avisa por aquí (y Android 16 ya no llama a onBackPressed)
    void escucharAtras() {
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::atras);
    }

    @Override
    public void onBackPressed() { atras(); }

    void atras() {
        web.evaluateJavascript("window.NexusAtras ? NexusAtras() : false", v -> { if (!"true".equals(v)) finish(); });
    }

    @Override
    protected void onResume() { super.onResume(); pantallaCompleta(); }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.dispatchEvent(new Event('pagehide'))", null);
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        bt.salir();
        raiz.removeAllViews();
        web.destroy();
        super.onDestroy();
    }
}
