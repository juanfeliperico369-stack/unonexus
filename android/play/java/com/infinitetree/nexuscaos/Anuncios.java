package com.infinitetree.nexuscaos;

import android.os.SystemClock;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

/** Un anuncio al subir de nivel. Primero el permiso (UMP), después se carga uno y se guarda listo. Nunca hace esperar al jugador. */
final class Anuncios {
    private static final long VIGENCIA = 55 * 60 * 1000; // los anuncios vencen a la hora
    private final PuentePlay p;
    private boolean pidiendo, iniciado, cargando;
    private volatile InterstitialAd listo;
    private volatile long cuando;

    Anuncios(PuentePlay p) { this.p = p; }

    void cerrar() { listo = null; }

    void preparar() {
        if (iniciado) { cargar(); return; }
        if (pidiendo) return;
        pidiendo = true;
        ConsentInformation c = UserMessagingPlatform.getConsentInformation(p.act);
        c.requestConsentInfoUpdate(p.act, new ConsentRequestParameters.Builder().build(),
            () -> p.enPantalla(() -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(p.act, e -> { pidiendo = false; iniciar(); })),
            e -> { pidiendo = false; iniciar(); }); // sin internet: vale el permiso de la última vez, si lo hay
    }

    private void iniciar() {
        if (iniciado || !UserMessagingPlatform.getConsentInformation(p.act).canRequestAds()) return;
        iniciado = true;
        // Juego para mayores de 13: solo anuncios aptos para adolescentes o más suaves
        MobileAds.setRequestConfiguration(new RequestConfiguration.Builder().setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_PG).build());
        new Thread(() -> MobileAds.initialize(p.act.getApplicationContext(), s -> p.enPantalla(this::cargar)), "nexus-anuncios").start();
    }

    private boolean vigente() { return listo != null && SystemClock.elapsedRealtime() - cuando < VIGENCIA; }

    private void cargar() {
        if (!iniciado || cargando || vigente()) return;
        cargando = true;
        InterstitialAd.load(p.act, BuildConfig.ANUNCIO, new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
            @Override public void onAdLoaded(InterstitialAd ad) { cargando = false; cuando = SystemClock.elapsedRealtime(); listo = ad; }
            @Override public void onAdFailedToLoad(LoadAdError e) { cargando = false; }
        });
    }

    /** La llama el juego desde otro hilo: responde al instante si hay uno listo. */
    boolean mostrar() {
        final InterstitialAd ad = listo;
        if (ad == null || !vigente()) { p.enPantalla(() -> { listo = null; cargar(); }); return false; }
        listo = null;
        p.enPantalla(() -> {
            ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                @Override public void onAdDismissedFullScreenContent() { seguir(); }
                @Override public void onAdFailedToShowFullScreenContent(AdError e) { seguir(); }
            });
            ad.show(p.act);
        });
        return true;
    }

    private void seguir() { p.juego("window.NexusAnuncios&&NexusAnuncios.cerrado()", null); p.enPantalla(this::cargar); }

    boolean pidePrivacidad() {
        return UserMessagingPlatform.getConsentInformation(p.act).getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
    }

    void privacidad() { UserMessagingPlatform.showPrivacyOptionsForm(p.act, e -> { }); }
}
