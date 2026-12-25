package com.infinitetree.nexuscaos;

/** La app de Google Play: el mismo juego, con la tienda y los anuncios de Google conectados en window.NexusPuente. */
public class ActividadPlay extends MainActivity {
    PuentePlay play;

    @Override protected void puentes() { play = new PuentePlay(this, web); web.addJavascriptInterface(play, "NexusPuente"); }

    @Override protected void onResume() { super.onResume(); if (play != null) play.tienda.alVolver(); }

    @Override protected void onDestroy() { if (play != null) play.cerrar(); super.onDestroy(); }
}
