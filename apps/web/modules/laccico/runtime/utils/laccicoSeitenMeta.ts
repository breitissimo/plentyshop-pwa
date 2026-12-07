/**
 * Seitentitel und Meta-Beschreibung für Startseite und Systemseiten (Rechtstexte, Kontakt), je Sprache.
 * Grund (Livegang-Prüfung 21.11.2026): Die PWA nahm dort den Shop-Standard „LACCICO | LACCICO“ und die
 * Beschreibung „Demo shop for PlentyONE Shop“. Texte wie im Ceres-Shop (Kategoriedaten Kat. 63 und Infoseiten),
 * offensichtliche Fehler dort bereinigt (EN-Seiten mit französischer Beschreibung, FR-Impressum mit alter Adresse).
 * Der Titel bekommt „| LACCICO“ automatisch angehängt (usePageTitle).
 * Kategorien und Artikel bleiben unberührt (eigene Daten aus Plenty).
 */
import type { LaccicoSeitenMeta as SeitenMeta, LaccicoSprache as Sprache } from './types';

const META: Record<string, Record<Sprache, SeitenMeta>> = {
  '/': {
    de: {
      titel: 'Gewachste Schnürsenkel kaufen | Rund & flach',
      beschreibung:
        'LACCICO: Premium-Schnürsenkel aus gewachster Baumwolle. Sorgfältig gefertigt, reißfest und elegant. Entdecken Sie Rund- und Flachsenkel für jeden Schuh.',
    },
    en: {
      titel: 'Buy waxed shoelaces | Round & flat',
      beschreibung:
        'LACCICO: premium shoelaces made of waxed cotton. Carefully made, tear-resistant and elegant. Discover round and flat laces for every shoe.',
    },
    fr: {
      titel: 'Acheter des lacets cirés | Ronds & plats',
      beschreibung:
        'LACCICO : lacets premium en coton ciré. Fabriqués avec soin, résistants à la déchirure et élégants. Découvrez des lacets ronds et plats pour chaque chaussure.',
    },
  },
  '/legal-disclosure': {
    de: {
      titel: 'Impressum',
      beschreibung:
        'Impressum von LACCICO. Rechtliche Informationen und Kontaktangaben zum Anbieter von hochwertigen gewachsten Schnürsenkeln.',
    },
    en: {
      titel: 'Imprint | Legal Information',
      beschreibung:
        'Legal notice for LACCICO. Legal information and contact details of the supplier of high-quality waxed shoelaces.',
    },
    fr: {
      titel: 'Mentions légales',
      beschreibung:
        'Mentions légales de LACCICO. Informations juridiques et coordonnées du fournisseur de lacets cirés de qualité.',
    },
  },
  '/terms-and-conditions': {
    de: {
      titel: 'AGB',
      beschreibung:
        'Allgemeine Geschäftsbedingungen (AGB) von LACCICO. Die rechtliche Basis für den Kauf unserer gewachsten Premium-Schnürsenkel.',
    },
    en: {
      titel: 'Terms and Conditions',
      beschreibung: 'Terms and conditions of LACCICO. The legal basis for buying our premium waxed shoelaces.',
    },
    fr: {
      titel: 'Conditions générales de vente',
      beschreibung:
        'Conditions générales de vente (CGV) de LACCICO. Base juridique de l’achat de nos lacets cirés premium.',
    },
  },
  '/privacy-policy': {
    de: {
      titel: 'Datenschutzerklärung',
      beschreibung:
        'Datenschutzerklärung von LACCICO. Wie wir Ihre Daten beim Kauf von gewachsten Schnürsenkeln schützen. Sicherer Umgang mit Ihren Informationen.',
    },
    en: {
      titel: 'Data protection | Security of your data',
      beschreibung:
        'Privacy policy of LACCICO. How we protect your data when you buy waxed shoelaces. Safe handling of your information.',
    },
    fr: {
      titel: 'Déclaration de confidentialité',
      beschreibung:
        'La protection de vos données est importante pour nous. Découvrez exactement quelles données nous traitons et stockons.',
    },
  },
  '/cancellation-rights': {
    de: {
      titel: '14 Tage Widerrufsrecht',
      beschreibung:
        'Informationen zum Widerrufsrecht bei LACCICO. So einfach geben Sie gewachste Schnürsenkel zurück, wenn diese nicht passen sollten.',
    },
    en: {
      titel: 'Cancellation | Your return options',
      beschreibung:
        'Information on the right of withdrawal at LACCICO. How to return waxed shoelaces easily if they do not fit.',
    },
    fr: {
      titel: 'Droit de rétractation de 14 jours',
      beschreibung: 'LACCICO : vous bénéficiez d’un droit de rétractation de 14 jours pour vos achats de lacets.',
    },
  },
  '/cancellation-form': {
    de: {
      titel: 'Widerrufsformular',
      beschreibung:
        'Das offizielle LACCICO Widerrufsformular. Nutzen Sie diese Vorlage für eine schnelle und unkomplizierte Rückgabe Ihrer Schnürsenkel-Bestellung.',
    },
    en: {
      titel: 'Cancellation form | Easy returns',
      beschreibung: 'The official LACCICO cancellation form for a quick and easy return of your shoelace order.',
    },
    fr: {
      titel: 'Formulaire de rétractation',
      beschreibung: 'Formulaire de rétractation si vous souhaitez révoquer le contrat.',
    },
  },
  '/contact': {
    de: {
      titel: 'Kontakt | Wir beraten Sie gerne',
      beschreibung:
        'Kontaktieren Sie LACCICO. Wir helfen Ihnen gerne bei Fragen zu unseren gewachsten Schnürsenkeln, Größen und Farben weiter. Jetzt Nachricht senden!',
    },
    en: {
      titel: "Contact | We're happy to advise you",
      beschreibung:
        "Contact LACCICO. We're happy to help with any questions you may have about our waxed shoelaces, sizes, and colors. Send us a message now!",
    },
    fr: {
      titel: 'Contactez-nous | Nous sommes heureux de vous conseiller',
      beschreibung:
        'Contactez LACCICO. Nous serons ravis de répondre à toutes vos questions concernant nos lacets cirés, les tailles et les couleurs. Envoyez-nous un message dès maintenant !',
    },
  },
  // Warenkorb, Kasse, Registrierung: vorher Shop-Standard „LACCICO | LACCICO“ (Prüfung Shop 6, 25.11.2026)
  '/cart': {
    de: { titel: 'Warenkorb', beschreibung: 'Ihr Warenkorb bei LACCICO: gewachste Schnürsenkel prüfen und bestellen.' },
    en: { titel: 'Shopping cart', beschreibung: 'Your LACCICO shopping cart: review and order your waxed shoelaces.' },
    fr: { titel: 'Panier', beschreibung: 'Votre panier LACCICO : vérifiez et commandez vos lacets cirés.' },
  },
  '/checkout': {
    de: { titel: 'Kasse', beschreibung: 'Bestellung bei LACCICO abschließen.' },
    en: { titel: 'Checkout', beschreibung: 'Complete your LACCICO order.' },
    fr: { titel: 'Paiement', beschreibung: 'Finalisez votre commande LACCICO.' },
  },
  '/wishlist': {
    de: { titel: 'Wunschliste', beschreibung: 'Ihre gemerkten Schnürsenkel bei LACCICO.' },
    en: { titel: 'Wishlist', beschreibung: 'Your saved shoelaces at LACCICO.' },
    fr: { titel: 'Liste de souhaits', beschreibung: 'Vos lacets enregistrés chez LACCICO.' },
  },
  // Suche: vorher Shop-Standard „LACCICO | LACCICO“ (Prüfung Shop 6, 01.12.2026)
  '/search': {
    de: { titel: 'Suche', beschreibung: 'Gewachste Schnürsenkel bei LACCICO suchen.' },
    en: { titel: 'Search', beschreibung: 'Search waxed shoelaces at LACCICO.' },
    fr: { titel: 'Recherche', beschreibung: 'Rechercher des lacets cirés chez LACCICO.' },
  },
  // Weitere Systemseiten ohne eigenen Titel (Prüfung 01.12.2026, vorher „LACCICO | LACCICO“)
  '/haendler': {
    de: { titel: 'Für Händler', beschreibung: 'LACCICO für Schuhmacher und Schuhhändler: gewachste Schnürsenkel zu Händlerpreisen.' },
    en: { titel: 'For retailers', beschreibung: 'LACCICO for cobblers and shoe retailers: waxed shoelaces at trade prices.' },
    fr: { titel: 'Pour revendeurs', beschreibung: 'LACCICO pour cordonniers et magasins de chaussures : lacets cirés à prix revendeur.' },
  },
  '/guest/login': {
    de: { titel: 'Anmelden oder als Gast bestellen', beschreibung: 'Bei LACCICO anmelden oder als Gast bestellen.' },
    en: { titel: 'Log in or order as guest', beschreibung: 'Log in to LACCICO or order as a guest.' },
    fr: { titel: 'Se connecter ou commander en invité', beschreibung: 'Connectez-vous à LACCICO ou commandez en tant qu’invité.' },
  },
  '/readonly-checkout': {
    de: { titel: 'Bestellung prüfen', beschreibung: 'Bestellung bei LACCICO prüfen und abschließen.' },
    en: { titel: 'Review order', beschreibung: 'Review and complete your LACCICO order.' },
    fr: { titel: 'Vérifier la commande', beschreibung: 'Vérifiez et finalisez votre commande LACCICO.' },
  },
  '/confirmation': {
    de: { titel: 'Bestellbestätigung', beschreibung: 'Vielen Dank für Ihre Bestellung bei LACCICO.' },
    en: { titel: 'Order confirmation', beschreibung: 'Thank you for your LACCICO order.' },
    fr: { titel: 'Confirmation de commande', beschreibung: 'Merci pour votre commande LACCICO.' },
  },
  '/offer': {
    de: { titel: 'Angebot', beschreibung: 'Ihr Angebot von LACCICO.' },
    en: { titel: 'Offer', beschreibung: 'Your offer from LACCICO.' },
    fr: { titel: 'Offre', beschreibung: 'Votre offre de LACCICO.' },
  },
  '/password-reset': {
    de: { titel: 'Passwort zurücksetzen', beschreibung: 'Passwort für Ihr LACCICO-Konto zurücksetzen.' },
    en: { titel: 'Reset password', beschreibung: 'Reset the password of your LACCICO account.' },
    fr: { titel: 'Réinitialiser le mot de passe', beschreibung: 'Réinitialisez le mot de passe de votre compte LACCICO.' },
  },
  '/offline': {
    de: { titel: 'Keine Verbindung', beschreibung: 'Keine Internetverbindung.' },
    en: { titel: 'Offline', beschreibung: 'No internet connection.' },
    fr: { titel: 'Hors ligne', beschreibung: 'Pas de connexion Internet.' },
  },
  '/my-account': {
    de: { titel: 'Mein Konto', beschreibung: 'Ihr Kundenkonto bei LACCICO.' },
    en: { titel: 'My account', beschreibung: 'Your LACCICO customer account.' },
    fr: { titel: 'Mon compte', beschreibung: 'Votre compte client LACCICO.' },
  },
  '/my-account/personal-data': {
    de: { titel: 'Persönliche Daten', beschreibung: 'Persönliche Daten in Ihrem LACCICO-Konto.' },
    en: { titel: 'Personal data', beschreibung: 'Personal data in your LACCICO account.' },
    fr: { titel: 'Données personnelles', beschreibung: 'Données personnelles de votre compte LACCICO.' },
  },
  '/my-account/billing-details': {
    de: { titel: 'Rechnungsadressen', beschreibung: 'Rechnungsadressen in Ihrem LACCICO-Konto.' },
    en: { titel: 'Billing addresses', beschreibung: 'Billing addresses in your LACCICO account.' },
    fr: { titel: 'Adresses de facturation', beschreibung: 'Adresses de facturation de votre compte LACCICO.' },
  },
  '/my-account/shipping-details': {
    de: { titel: 'Lieferadressen', beschreibung: 'Lieferadressen in Ihrem LACCICO-Konto.' },
    en: { titel: 'Shipping addresses', beschreibung: 'Shipping addresses in your LACCICO account.' },
    fr: { titel: 'Adresses de livraison', beschreibung: 'Adresses de livraison de votre compte LACCICO.' },
  },
  '/my-account/my-orders': {
    de: { titel: 'Meine Bestellungen', beschreibung: 'Ihre Bestellungen bei LACCICO.' },
    en: { titel: 'My orders', beschreibung: 'Your LACCICO orders.' },
    fr: { titel: 'Mes commandes', beschreibung: 'Vos commandes LACCICO.' },
  },
  '/my-account/returns': {
    de: { titel: 'Meine Retouren', beschreibung: 'Ihre Retouren bei LACCICO.' },
    en: { titel: 'My returns', beschreibung: 'Your LACCICO returns.' },
    fr: { titel: 'Mes retours', beschreibung: 'Vos retours LACCICO.' },
  },
  '/my-account/new-return': {
    de: { titel: 'Retoure anmelden', beschreibung: 'Retoure bei LACCICO anmelden.' },
    en: { titel: 'Register a return', beschreibung: 'Register a return with LACCICO.' },
    fr: { titel: 'Déclarer un retour', beschreibung: 'Déclarez un retour auprès de LACCICO.' },
  },
  '/my-account/wishlist': {
    de: { titel: 'Wunschliste', beschreibung: 'Ihre gemerkten Schnürsenkel bei LACCICO.' },
    en: { titel: 'Wishlist', beschreibung: 'Your saved shoelaces at LACCICO.' },
    fr: { titel: 'Liste de souhaits', beschreibung: 'Vos lacets enregistrés chez LACCICO.' },
  },
  '/register': {
    de: { titel: 'Konto anlegen', beschreibung: 'Kundenkonto bei LACCICO anlegen, als Privatkunde oder als Firma.' },
    en: {
      titel: 'Create account',
      beschreibung: 'Create a LACCICO customer account, as a private customer or a business.',
    },
    fr: {
      titel: 'Créer un compte',
      beschreibung: 'Créez un compte client LACCICO, en tant que particulier ou entreprise.',
    },
  },
};

/** Ersatz, wenn eine Seite gar keine eigene Beschreibung hat (statt „Demo shop for PlentyONE Shop“). */
const ERSATZ: Record<Sprache, string> = {
  de: META['/']!.de.beschreibung,
  en: META['/']!.en.beschreibung,
  fr: META['/']!.fr.beschreibung,
};

const sprache = (): Sprache => {
  const wert = String((useNuxtApp().$i18n as { locale: { value: string } }).locale.value || 'de').slice(0, 2);
  return wert === 'en' || wert === 'fr' ? wert : 'de';
};

/** Pfad ohne Sprachkürzel und ohne Schrägstrich am Ende: /en/contact → /contact, /fr → / */
/** Adressen der Rechtsseiten (wie Plenty-Kategorie/Ceres, seit 24.11.2026) → Schlüssel in META */
const ADRESSE_ZU_SCHLUESSEL: Record<string, string> = {
  '/laccico-finest-waxed-laces/agb': '/terms-and-conditions',
  '/laccico-finest-waxed-laces/terms-and-conditions': '/terms-and-conditions',
  '/laccicolacetsfinscires/termes': '/terms-and-conditions',
  '/laccico-finest-waxed-laces/widerrufsrecht': '/cancellation-rights',
  '/laccico-finest-waxed-laces/withdrawal': '/cancellation-rights',
  '/laccicolacetsfinscires/droitderevocation': '/cancellation-rights',
  '/laccico-finest-waxed-laces/impressum': '/legal-disclosure',
  '/laccico-finest-waxed-laces/imprint': '/legal-disclosure',
  '/laccicolacetsfinscires/mentionslegales': '/legal-disclosure',
  '/laccico-finest-waxed-laces/datenschutzerklaerung': '/privacy-policy',
  '/laccico-finest-waxed-laces/privacy-policy': '/privacy-policy',
  '/laccicolacetsfinscires/declarationdeconfidentialite': '/privacy-policy',
  '/laccico-finest-waxed-laces/widerrufsrecht/widerrufsformular': '/cancellation-form',
  '/laccico-finest-waxed-laces/withdrawal/withdrawal-form': '/cancellation-form',
  '/laccicolacetsfinscires/droitderevocation/formerevocable': '/cancellation-form',
  '/laccico-finest-waxed-laces/info/kontakt': '/contact',
  '/laccico-finest-waxed-laces/info/contact': '/contact',
  '/laccicolacetsfinscires/info/contact': '/contact',
  '/warenkorb': '/cart',
  '/basket': '/cart',
  '/panier': '/cart',
};

/** Seiten mit Kennungen in der Adresse (/confirmation/123/abc) → Schlüssel ohne Kennungen (01.12.2026) */
const MIT_KENNUNG = [
  '/confirmation',
  '/offer',
  '/password-reset',
  '/my-account/my-orders',
  '/my-account/new-return',
];

const grundpfad = (pfad: string): string => {
  const ohneSprache = pfad.replace(/^\/(de|en|fr)(?=\/|$)/, '') || '/';
  const ohneSchraegstrich = ohneSprache.length > 1 ? ohneSprache.replace(/\/$/, '') : ohneSprache;
  const mitKennung = MIT_KENNUNG.find((vorne) => ohneSchraegstrich.startsWith(`${vorne}/`));
  return ADRESSE_ZU_SCHLUESSEL[ohneSchraegstrich] ?? mitKennung ?? ohneSchraegstrich;
};

export const laccicoSeitenMeta = (pfad: string): SeitenMeta | undefined => META[grundpfad(pfad)]?.[sprache()];

export const laccicoErsatzBeschreibung = (): string => ERSATZ[sprache()];

/** LACCICO-Logo als PNG auf dem Plenty-CDN (827 × 204 px) */
export const LACCICO_LOGO_PNG = 'https://cdn02.plentyone.com/qadol2fdwt1n/frontend/Logo/2026-2-SHOP.png';

/**
 * Kopf-Logo (Ladezeit 07.12.2026): Das PNG (827 px, 17 KB, ohne Browser-Cache) steht als gespeicherte Editor-Einstellung
 * in Shop 6 und geht der Vorgabe in modules/laccico vor. Genau diese Adresse wird gegen die eigene WebP-Fassung
 * (340 px = doppelte Anzeigebreite, 9 KB, 30 Tage Cache) getauscht; jede andere Logo-Adresse bleibt unverändert.
 * Feste Anzeigegröße 170 × 42, damit der Kopf beim Laden nicht springt.
 */
export const LACCICO_LOGO_WEBP = '/_nuxt-plenty/laccico/bilder/LACCICO-Logo-2026-2-340.webp';
export const LACCICO_LOGO_GROESSE = { breite: '170', hoehe: '42' };
export const laccicoKopfLogo = (adresse: string): string => (adresse === LACCICO_LOGO_PNG ? LACCICO_LOGO_WEBP : adresse);

/**
 * Vorschaubild beim Teilen (og:image, Livegang-Prüfung 10.5, 04.12.2026): Die Shop-Vorgabe
 * `/_nuxt-plenty/images/logo.svg` gibt es nicht (404), und SVG nehmen Facebook/WhatsApp nicht an.
 * Nur eine absolute Rasterbild-Adresse aus den Shop-Einstellungen wird übernommen, sonst das LACCICO-Logo.
 */
export const laccicoTeilenBild = (einstellung?: string): string =>
  einstellung && /^https?:\/\//.test(einstellung) && !/\.svg(\?|$)/i.test(einstellung) ? einstellung : LACCICO_LOGO_PNG;

/**
 * Artikeladresse ohne Varianten-ID, gleiche Regel wie der Cloudflare-Worker „canonical-rewriter“
 * (`07_Shop\Skripte\Cloudflare_canonical-rewriter.js` › adresseOhneVariante): `…_273_1297` → `…_273`,
 * `/a-273` → `_273`, ohne `?…`. Livegang 6.3 (06.12.2026): Der Server liefert das Canonical schon so
 * (Worker), nach dem Laden setzte die PWA es aber wieder mit Varianten-ID (Plenty-Vorgabe).
 */
export const laccicoAdresseOhneVariante = (href: string): string =>
  (href.split('?')[0] ?? '').replace(/_(\d+)_\d+(\/?)$/, '_$1$2').replace(/\/a-(\d+)(\/?)$/, '_$1$2');
