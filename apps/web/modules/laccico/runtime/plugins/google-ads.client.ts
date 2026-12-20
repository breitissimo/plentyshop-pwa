import { orderGetters, productGetters } from '@plentymarkets/shop-api';

/**
 * Google Ads für LACCICO (wie der Tag-Manager-Container GTM-T4GVHHB im Ceres-Shop):
 * Konto AW-976924790, Kauf-Conversion mit Label, nur nach Cookie-Zustimmung (gleiche Zustimmung wie Google Analytics, Gruppe Marketing).
 * GA4 (view_item, add_to_cart, purchase …) liefert das Modul @plentymarkets/shop-module-gtag.
 */
const ADS_ID = 'AW-976924790';
const KAUF_LABEL = 'mJLaCOD6t7oBEPbg6tED';

export default defineNuxtPlugin({
  parallel: true,
  setup() {
    // Ads nur, wenn Google Ads und Google Analytics erlaubt sind (eigener Eintrag in der Cookie-Leiste seit 09.12.)
    const { consent: analyseErlaubt } = useCookieConsent('CookieBar.moduleGoogleAnalytics.googleAnalytics');
    const { consent: adsErlaubt } = useCookieConsent('CookieBar.laccicoGoogleAds.name');
    const consent = computed(() => Boolean(analyseErlaubt.value && adsErlaubt.value));
    // LACCICO 20.12.2026: Nie selbst `window.dataLayer` anlegen. Das GA4-Modul richtet Google (`js`, `config G-…`)
    // nur ein, wenn noch kein dataLayer existiert. Bis 20.12. legte unser view_item auf Artikelseiten den dataLayer
    // beim Zustimmen zuerst an; dann fehlten `js` und `config`, Google verarbeitete nichts (GA4 und Ads ohne Käufe
    // seit dem Livegang 10.12., Anzeigen-Besucher landen auf Artikelseiten). Deshalb: alles puffern, bis das Modul
    // eingerichtet hat, dann Ads konfigurieren und den Puffer senden.
    const ebene = () => (window as unknown as { dataLayer?: unknown[] }).dataLayer;
    let bereit = false;
    const puffer: unknown[][] = [];
    const gtag = (...args: unknown[]) => {
      if (!bereit) {
        puffer.push(args);
        return;
      }
      ebene()?.push(args as never);
    };
    let konfiguriert = false;
    const konfigurieren = () => {
      if (konfiguriert) return;
      konfiguriert = true;
      let versuche = 0;
      const warten = setInterval(() => {
        const liste = ebene();
        if (liste?.length || ++versuche > 50) {
          clearInterval(warten);
          if (liste?.length) {
            bereit = true;
            gtag('config', ADS_ID);
            puffer.splice(0).forEach((eintrag) => gtag(...eintrag));
          }
        }
      }, 200);
    };
    if (consent.value) konfigurieren();
    watch(consent, (wert) => wert && konfigurieren());

    // view_item beim Öffnen einer Artikelseite (Ceres: „Produktdetailseite“, Grundlage für Remarketing)
    const { currentProduct } = useProducts();
    let zuletzt = 0;
    watch(
      () => [productGetters.getVariationId(currentProduct.value), consent.value] as const,
      ([variante]) => {
        if (!consent.value || !variante || variante === zuletzt) return;
        zuletzt = variante;
        gtag('event', 'view_item', {
          currency: 'EUR',
          value: productGetters.getPrice(currentProduct.value) || undefined,
          items: [{ item_id: variante, item_name: productGetters.getName(currentProduct.value) }],
        });
      },
      { immediate: true },
    );

    const { on } = usePlentyEvent();
    on('frontend:orderCreated', (order) => {
      if (!consent.value || !order?.order || !order?.totals) return;
      gtag('event', 'conversion', {
        send_to: `${ADS_ID}/${KAUF_LABEL}`,
        // gleiche Grundlage wie das GA4-Modul (Einstellung „Bruttopreise an Google Analytics senden“, hier aus), damit GA4 und Ads gleich viel Umsatz melden
        value: useRuntimeConfig().public.pwa_module_gtag?.showGrossPrices ? order.totals.totalGross : order.totals.totalNet,
        currency: order.totals.currency,
        transaction_id: orderGetters.getId(order),
      });
    });
  },
});
