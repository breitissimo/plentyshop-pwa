import { addImportsDir, addPlugin, addRouteMiddleware, addServerHandler, createResolver, defineNuxtModule } from 'nuxt/kit';

/**
 * LACCICO: Aussehen und Seiteninhalte des LACCICO-Shops.
 *
 * - Farben, Logo, Favicon wie im bisherigen Ceres-Shop (Plugin-Set 30), als Standardwerte;
 *   im Editor gespeicherte Einstellungen gehen vor.
 * - Schrift Averta und Grundstil (runtime/assets/laccico.css).
 * - Seiteninhalte liegen im Fork unter runtime/inhalte/<sprache>/<typ>_<id>.json und werden über
 *   /_laccico/inhalt/<sprache>/<typ>_<id> ausgeliefert. Für Seiten mit eigener Datei hat die Datei Vorrang
 *   vor dem Plenty-Editor; alle anderen Seiten kommen wie gewohnt aus dem Editor.
 */
export default defineNuxtModule({
  meta: {
    name: 'laccico',
    configKey: 'laccico',
  },
  setup(_options, nuxt) {
    const resolver = createResolver(import.meta.url);

    nuxt.options.css.push(resolver.resolve('./runtime/assets/laccico.css'));

    // Livegang 8.1 (05.12.2026): Averta Light (Fließtext) und Bold (Überschriften) vorladen; ohne Vorladen brach der Text nach
    // dem Nachladen der Schrift anders um, auf der Artikelseite (820 px) sprang der Preis um 40 px (CLS 0,15)
    nuxt.options.app.head.link = [
      ...(nuxt.options.app.head.link ?? []),
      ...['light', 'bold'].map((schnitt) => ({
        rel: 'preload' as const,
        as: 'font' as const,
        type: 'font/woff2',
        crossorigin: 'anonymous' as const,
        href: `/_nuxt-plenty/laccico/fonts/averta-${schnitt}-webfont.woff2`,
      })),
    ];

    const oeffentlich = nuxt.options.runtimeConfig.public as Record<string, unknown>;
    const standard: Record<string, string> = {
      primaryColor: '#4e6066',
      secondaryColor: '#5e3b42',
      headerBackgroundColor: '#4e6066',
      iconColor: '#ffffff',
      // Logo wie Ceres Set 28 (N 19.11.2026: richtige Fassung mit Signet im O): Original 2026-2-SHOP.png 827 x 204 px; seit 07.12. als WebP 340 px (doppelte Anzeigebreite 170 px, Breite in laccico.css), 9 statt 17 KB, mit Browser-Cache
      headerLogo: '/_nuxt-plenty/laccico/bilder/LACCICO-Logo-2026-2-340.webp',
      favicon: 'https://cdn02.plentyone.com/qadol2fdwt1n/frontend/Logo/Favicon/LACCICO_Favicon_Korund_16.png',
      metaTitle: 'LACCICO',
      ogTitle: 'LACCICO',
    };
    // Liste „Zuletzt angesehen“ auf Kategorie- und Artikelseiten wie Ceres (N 20.11.2026); ab Werk aus, dann bleibt die Liste leer.
    // Als Ja/Nein-Wert (Typ wie settings.config). Ein im Editor gespeicherter Wert (Einstellungen › Privacy › Track last seen products) geht vor.
    if (!process.env.NUXT_PUBLIC_ENABLE_LAST_SEEN_TRACKING) {
      oeffentlich.enableLastSeenTracking = true;
    }
    Object.entries(standard).forEach(([schluessel, wert]) => {
      const umgebung = `NUXT_PUBLIC_${schluessel.replace(/([A-Z])/g, '_$1').toUpperCase()}`;
      if (!process.env[umgebung]) {
        oeffentlich[schluessel] = wert;
      }
    });

    nuxt.options.nitro.serverAssets = nuxt.options.nitro.serverAssets || [];
    nuxt.options.nitro.serverAssets.push({ baseName: 'laccico', dir: resolver.resolve('./runtime/inhalte') });

    addServerHandler({
      route: '/_laccico/inhalt/:sprache/:seite',
      handler: resolver.resolve('./runtime/server/inhalt'),
    });

    // Rechtsseiten und Warenkorb liegen seit 24.11.2026 unter den Adressen der Plenty-Kategorien wie in Ceres
    // (paths in app/pages/*.vue). Die englischen PWA-Systemnamen und die Ceres-Kurzadresse /gtc leiten dorthin (301).
    const systemseiten: Record<string, string> = {
      '/terms-and-conditions': '/laccico-finest-waxed-laces/agb',
      '/de/terms-and-conditions': '/de/laccico-finest-waxed-laces/agb',
      '/en/terms-and-conditions': '/en/laccico-finest-waxed-laces/terms-and-conditions',
      '/fr/terms-and-conditions': '/fr/laccicolacetsfinscires/termes',
      '/cancellation-rights': '/laccico-finest-waxed-laces/widerrufsrecht',
      '/de/cancellation-rights': '/de/laccico-finest-waxed-laces/widerrufsrecht',
      '/en/cancellation-rights': '/en/laccico-finest-waxed-laces/withdrawal',
      '/fr/cancellation-rights': '/fr/laccicolacetsfinscires/droitderevocation',
      '/legal-disclosure': '/laccico-finest-waxed-laces/impressum',
      '/de/legal-disclosure': '/de/laccico-finest-waxed-laces/impressum',
      '/en/legal-disclosure': '/en/laccico-finest-waxed-laces/imprint',
      '/fr/legal-disclosure': '/fr/laccicolacetsfinscires/mentionslegales',
      '/privacy-policy': '/laccico-finest-waxed-laces/datenschutzerklaerung',
      '/de/privacy-policy': '/de/laccico-finest-waxed-laces/datenschutzerklaerung',
      '/en/privacy-policy': '/en/laccico-finest-waxed-laces/privacy-policy',
      '/fr/privacy-policy': '/fr/laccicolacetsfinscires/declarationdeconfidentialite',
      '/cancellation-form': '/laccico-finest-waxed-laces/widerrufsrecht/widerrufsformular',
      '/de/cancellation-form': '/de/laccico-finest-waxed-laces/widerrufsrecht/widerrufsformular',
      '/en/cancellation-form': '/en/laccico-finest-waxed-laces/withdrawal/withdrawal-form',
      '/fr/cancellation-form': '/fr/laccicolacetsfinscires/droitderevocation/formerevocable',
      '/cart': '/warenkorb',
      '/de/cart': '/de/warenkorb',
      '/en/cart': '/en/basket',
      '/fr/cart': '/fr/panier',
      // Ceres-Kurzadresse der AGB (in der PWA sonst 404, geprüft 21.11.2026)
      '/gtc': '/laccico-finest-waxed-laces/agb',
      '/en/gtc': '/en/laccico-finest-waxed-laces/terms-and-conditions',
      '/fr/gtc': '/fr/laccicolacetsfinscires/termes',
      // Kontaktseite liegt seit 29.11.2026 unter der Ceres-Adresse; die PWA-Systemadresse leitet dorthin
      '/contact': '/laccico-finest-waxed-laces/info/kontakt',
      '/de/contact': '/de/laccico-finest-waxed-laces/info/kontakt',
      '/en/contact': '/en/laccico-finest-waxed-laces/info/contact',
      '/fr/contact': '/fr/laccicolacetsfinscires/info/contact',
    };
    const routeRules = (nuxt.options.routeRules = nuxt.options.routeRules || {});
    Object.entries(systemseiten).forEach(([von, nach]) => {
      routeRules[von] = { redirect: { to: nach, statusCode: 301 } };
    });

    // Weiterleitungen und Gast-/Newsletter-Seiten gehören nicht in die Sitemap (Search Console meldet sonst
    // „Seite mit Weiterleitung“). Das Sitemap-Modul liest die Liste erst nach diesem Modul.
    // Alle Weiterleitungen aus routeRules, auch die der Startseiten-Kategorie 63 aus nuxt.config.ts
    // (sonst /laccico-finest-waxed-laces 301 und /en/en/… 404 in content-sitemap.xml, GSC 16.12.2026).
    const weiterleitungen = Object.entries(routeRules)
      .filter(([, regel]) => Boolean((regel as { redirect?: unknown })?.redirect))
      .map(([pfad]) => pfad);
    const sitemap = ((nuxt.options as unknown as Record<string, { exclude?: string[] }>).plentySitemap ||= {});
    sitemap.exclude = [
      ...(sitemap.exclude || []),
      ...weiterleitungen,
      '/guest**',
      '/newsletter**',
    ];

    addImportsDir(resolver.resolve('./runtime/utils'));

    // Händler (Klasse 7) kommen nicht auf Warenkorb und Kasse, sondern auf /haendler (Livegang-Prüfung 3.4, 04.12.2026)
    addRouteMiddleware({ name: 'laccico-haendler-sperre', path: resolver.resolve('./runtime/middleware/haendler-sperre'), global: true });

    addPlugin({ src: resolver.resolve('./runtime/plugins/faq-fenster.client'), mode: 'client' });
    addPlugin({ src: resolver.resolve('./runtime/plugins/google-ads-cookie.server'), mode: 'server' });
    addPlugin({ src: resolver.resolve('./runtime/plugins/google-ads.client'), mode: 'client' });
    addPlugin({ src: resolver.resolve('./runtime/plugins/filter-knopf.client'), mode: 'client' });
    addPlugin({ src: resolver.resolve('./runtime/plugins/kopf-hoehe.client'), mode: 'client' });
  },
});
