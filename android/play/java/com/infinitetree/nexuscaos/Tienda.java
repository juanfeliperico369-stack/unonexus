package com.infinitetree.nexuscaos;

import android.os.SystemClock;
import android.util.Base64;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import com.android.billingclient.api.BillingClient.ProductType;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Compras de Google Play. Productos: completo (una vez), item_1…item_100 (una vez) y donar_1/3/5/10 (se pueden repetir).
 * Orden que protege al jugador: primero el juego guarda lo comprado y solo entonces se le confirma a Google. Si algo se
 * corta en medio, la compra sigue sin confirmar y se entrega la próxima vez que se abra.
 */
final class Tienda {
    private static final String[] DONAR = { "donar_1", "donar_3", "donar_5", "donar_10" };
    private final PuentePlay p;
    private final BillingClient cliente;
    private final Map<String, ProductDetails> productos = new HashMap<>();
    private final Set<String> enCurso = new HashSet<>(); // compras que ya se están entregando
    private boolean conectando;
    private long ultimaCompra = -1; // cuándo llegó la última compra nueva

    static boolean valido(String s) { return s != null && s.matches("completo|donar_(1|3|5|10)|item_([1-9]\\d?|100)"); }

    Tienda(PuentePlay p) {
        this.p = p;
        cliente = BillingClient.newBuilder(p.act)
            .setListener((r, compras) -> p.enPantalla(() -> alComprar(r, compras)))
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
    }

    void cerrar() { cliente.endConnection(); }

    private static boolean bien(BillingResult r) { return r.getResponseCode() == BillingResponseCode.OK; }

    private void aviso(String que) { p.juego("window.NexusTienda&&NexusTienda.aviso&&NexusTienda.aviso(" + JSONObject.quote(que) + ")", null); }

    /** Al abrir la app y al volver a ella: entrega lo que haya quedado pendiente. */
    void alVolver() {
        if (cliente.isReady()) { restaurar(false); if (productos.isEmpty()) pedirProductos(); return; }
        conectar(() -> { pedirProductos(); restaurar(false); }, null);
    }

    private void conectar(Runnable listo, Runnable mal) {
        if (cliente.isReady()) { listo.run(); return; }
        if (conectando) { if (mal != null) mal.run(); return; }
        conectando = true;
        cliente.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult r) { p.enPantalla(() -> { conectando = false; if (bien(r)) listo.run(); else if (mal != null) mal.run(); }); }
            @Override public void onBillingServiceDisconnected() { p.enPantalla(() -> conectando = false); }
        });
    }

    private void pedirProductos() {
        List<QueryProductDetailsParams.Product> l = new ArrayList<>();
        l.add(producto("completo"));
        for (String d : DONAR) l.add(producto(d));
        for (int i = 1; i <= 100; i++) l.add(producto("item_" + i));
        cliente.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(l).build(), (r, res) -> p.enPantalla(() -> {
            if (!bien(r)) return;
            JSONObject precios = new JSONObject();
            for (ProductDetails d : res.getProductDetailsList()) {
                ProductDetails.OneTimePurchaseOfferDetails o = d.getOneTimePurchaseOfferDetails();
                if (o == null) continue;
                productos.put(d.getProductId(), d);
                try { precios.put(d.getProductId(), o.getFormattedPrice()); } catch (org.json.JSONException e) { /* no pasa con textos */ }
            }
            mandarPrecios(precios, 0);
        }));
    }

    /** El juego puede estar cargando todavía: se insiste unos segundos. */
    private void mandarPrecios(JSONObject precios, int intento) {
        p.juego("!!(window.NexusTienda&&NexusTienda.alCambiar&&(NexusTienda.precios(" + precios + "),NexusTienda.alCambiar(),1))", v -> {
            if (!"true".equals(v) && intento < 20) p.web.postDelayed(() -> mandarPrecios(precios, intento + 1), 500);
        });
    }

    private static QueryProductDetailsParams.Product producto(String id) {
        return QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(ProductType.INAPP).build();
    }

    void comprar(String sku) {
        ProductDetails d = productos.get(sku);
        if (d == null || !cliente.isReady()) { aviso("error"); alVolver(); return; }
        BillingFlowParams.ProductDetailsParams.Builder b = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d);
        ProductDetails.OneTimePurchaseOfferDetails o = d.getOneTimePurchaseOfferDetails();
        if (o != null && o.getOfferToken() != null && !o.getOfferToken().isEmpty()) b.setOfferToken(o.getOfferToken());
        BillingResult r = cliente.launchBillingFlow(p.act, BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(b.build())).build());
        if (r.getResponseCode() == BillingResponseCode.ITEM_ALREADY_OWNED) restaurar(true); else if (!bien(r)) aviso("error");
    }

    private void alComprar(BillingResult r, List<Purchase> compras) {
        int c = r.getResponseCode();
        if (c == BillingResponseCode.USER_CANCELED) return;
        if (c == BillingResponseCode.ITEM_ALREADY_OWNED) { restaurar(true); return; }
        if (c != BillingResponseCode.OK || compras == null) { aviso("error"); return; }
        ultimaCompra = SystemClock.elapsedRealtime();
        for (Purchase x : compras) entregar(x, true);
    }

    /** avisar = lo pidió el jugador con el botón. */
    void restaurar(boolean avisar) {
        if (!cliente.isReady()) { conectar(() -> restaurar(avisar), avisar ? () -> aviso("error") : null); return; }
        final long pedida = SystemClock.elapsedRealtime();
        cliente.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(ProductType.INAPP).build(), (r, compras) -> p.enPantalla(() -> {
            if (!bien(r)) { if (avisar) aviso("error"); return; }
            JSONArray vigentes = new JSONArray();
            for (Purchase x : compras) {
                if (x.getPurchaseState() == Purchase.PurchaseState.PURCHASED && autentica(x)) for (String id : x.getProducts()) vigentes.put(id);
                entregar(x, false);
            }
            // Una lista pedida cerca de una compra nueva puede venir vieja: esa no cierra nada
            if (ultimaCompra < 0 || pedida - ultimaCompra > 60000) p.juego("window.NexusTienda&&NexusTienda.vigentes&&NexusTienda.vigentes(" + vigentes + ")", null);
            if (avisar) aviso(vigentes.length() > 0 ? "restaurado" : "nada");
        }));
    }

    private void entregar(Purchase x, boolean nueva) {
        if (x.getPurchaseState() == Purchase.PurchaseState.PENDING) { if (nueva) aviso("pendiente"); return; }
        if (x.getPurchaseState() != Purchase.PurchaseState.PURCHASED || !autentica(x)) return;
        final String ficha = x.getPurchaseToken();
        for (String id : x.getProducts()) {
            if (!valido(id)) continue;
            if (id.startsWith("donar_")) { // se gasta en Google y después se agradece una sola vez
                if (!enCurso.add(ficha)) continue;
                cliente.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(ficha).build(), (r, t) -> p.enPantalla(() -> { enCurso.remove(ficha); if (bien(r)) alJuego(id, 0, null); }));
            } else alJuego(id, 0, x.isAcknowledged() ? null : () -> cliente.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(ficha).build(), r -> { }));
        }
    }

    /** Le entrega la compra al juego y espera su «sí» antes de seguir. Si el juego aún carga, insiste. */
    private void alJuego(String id, int intento, Runnable despues) {
        p.juego("!!(window.NexusTienda&&NexusTienda.alEntregar&&NexusTienda.entregar(" + JSONObject.quote(id) + "))", v -> {
            if ("true".equals(v)) { if (despues != null) despues.run(); }
            else if (intento < 20) p.web.postDelayed(() -> alJuego(id, intento + 1, despues), 500);
        });
    }

    /** Comprueba la firma de Google con la clave pública de licencias, si el titular la puso en nexus.properties. */
    private static boolean autentica(Purchase x) {
        if (BuildConfig.LICENCIA.isEmpty()) return true;
        try {
            PublicKey k = KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.decode(BuildConfig.LICENCIA, Base64.DEFAULT)));
            Signature f = Signature.getInstance("SHA1withRSA"); // es el algoritmo que usa Google Play para firmar compras
            f.initVerify(k); f.update(x.getOriginalJson().getBytes(StandardCharsets.UTF_8));
            return f.verify(Base64.decode(x.getSignature(), Base64.DEFAULT));
        } catch (Exception e) { return false; }
    }
}
