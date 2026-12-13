/**
 * LACCICO (N 13.12.2026): Artikel vergleichen. Bis zu 4 Artikel werden im Browser gemerkt (localStorage),
 * eine Leiste unten zeigt sie, das Vergleichsfenster stellt Preis, Bewertung und Merkmale nebeneinander.
 * Merkmale kommen aus den Plenty-Tags der Variante („Durchmesser: 2 mm“ usw.), interne wie „Modell“ bleiben weg.
 */
import type { Product } from '@plentymarkets/shop-api';
import { productGetters } from '@plentymarkets/shop-api';
import type { LaccicoVergleichEintrag } from './types';
import { laccicoKartenPreis } from './laccicoKarte';

export const LACCICO_VERGLEICH_HOECHSTENS = 4;
const SPEICHER = 'laccicoVergleich3'; // 3: mit Vergleichspreis (13.12.2026)
const MERKMAL_FARBE = 'Farbe';
const MERKMAL_LAENGENTIPP = 'Längentipp';
const INTERNE_MERKMALE = new Set(['Modell']);
/** Gleiche Merkmale unter einem Namen (N 13.12.2026: „Grad der Wachsung“ stand doppelt, Plenty-Tag teils „des“) */
const MERKMAL_NAMEN: Record<string, string> = {
  'Grad des Wachsung': 'Grad der Wachsung',
  Durchmesser: 'Durchmesser / Breite',
  Breite: 'Durchmesser / Breite',
  'Für Ösenart': 'Passende Ösen',
  'Für aufgesetzte Ösen': 'Passende Ösen',
};
const TAG_AUFGESETZTE_OESEN = 'Für aufgesetzte Ösen';
const AUFGESETZT = 'Aufgesetzt';

/** Farbe wie im Titel: Teil nach dem letzten „ – “, sonst nach dem Linienkürzel (z. B. „R2-CS Dunkelbraun“). */
const farbeAusName = (name: string): string => {
  const strich = name.lastIndexOf(' – ');
  const teil = strich >= 0 ? name.slice(strich + 3).trim() : name;
  return teil.match(/\b[A-Z]\d-[A-Z]{2}\s+(.+)$/)?.[1]?.trim() ?? (strich >= 0 ? teil : '');
};

/** Länge der Variante aus der Variantennummer (Modell-Farbe-Länge, z. B. 0479C3-0651-060 = 60 cm). */
const laengeAusNummer = (nummer: string): string => {
  const cm = nummer.match(/-(\d{2,3})$/)?.[1];
  return cm ? `${Number(cm)} cm` : '';
};

const merkmaleAus = (produkt: Product): Record<string, string> => {
  const merkmale: Record<string, string> = {};
  const farbe = farbeAusName(productGetters.getName(produkt));
  if (farbe) {
    merkmale[MERKMAL_FARBE] = farbe;
  }
  for (const tag of produkt.tags ?? []) {
    const text = tag.names?.name?.trim() ?? '';
    const trenner = text.indexOf(':');
    if (trenner < 0) {
      continue; // Farbfamilien-Tags (z. B. „Blau“): Farbe kommt aus dem Titel
    }
    const roh = text.slice(0, trenner).trim();
    const merkmal = MERKMAL_NAMEN[roh] ?? roh;
    let wert = text.slice(trenner + 1).trim();
    // Innenmaß steht in zwei Tags: „Für Ösenart: Verdeckt, Innenmaß 3 mm“ und „Für aufgesetzte Ösen: Innenmaß >5 mm“
    if (roh === TAG_AUFGESETZTE_OESEN) {
      wert = `${AUFGESETZT}, ${wert}`;
    }
    if (merkmal && wert && !INTERNE_MERKMALE.has(merkmal) && !merkmale[merkmal]) {
      merkmale[merkmal] = wert;
    }
  }
  // Längentipp gilt für die Länge der angezeigten Variante (N 13.12.2026): Länge davor
  const laenge = laengeAusNummer(String(produkt.variation?.number ?? ''));
  if (merkmale[MERKMAL_LAENGENTIPP] && laenge) {
    merkmale[MERKMAL_LAENGENTIPP] = `${laenge}: ${merkmale[MERKMAL_LAENGENTIPP]}`;
  }
  return merkmale;
};

export const useLaccicoVergleich = () => {
  const liste = useState<LaccicoVergleichEintrag[]>('laccicoVergleich', () => []);
  const offen = useState<boolean>('laccicoVergleichOffen', () => false);
  const geladen = useState<boolean>('laccicoVergleichGeladen', () => false);
  const localePath = useLocalizedPath();

  const speichern = () => {
    if (import.meta.client) {
      globalThis.localStorage?.setItem(SPEICHER, JSON.stringify(liste.value));
    }
  };

  /** Einmal je Sitzung aus dem Browser lesen. */
  const laden = () => {
    if (!import.meta.client || geladen.value) {
      return;
    }
    geladen.value = true;
    try {
      const roh = globalThis.localStorage?.getItem(SPEICHER);
      liste.value = roh ? (JSON.parse(roh) as LaccicoVergleichEintrag[]).slice(0, LACCICO_VERGLEICH_HOECHSTENS) : [];
    } catch {
      liste.value = [];
    }
  };

  const eintragAus = (produkt: Product): LaccicoVergleichEintrag => {
    const itemId = String(productGetters.getItemId(produkt));
    const variationId = String(productGetters.getVariationId(produkt));
    const basis = `/${productGetters.getUrlPath(produkt)}_${itemId}`;
    return {
      itemId,
      variationId,
      pfad: localePath(productGetters.shouldAppendVariationToLink(produkt) ? `${basis}_${variationId}` : basis),
      name: productGetters.getName(produkt),
      bild: productGetters.getCoverImage(produkt) || '',
      preis: laccicoKartenPreis(produkt).preis,
      durchgestrichen: laccicoKartenPreis(produkt).durchgestrichen,
      bewertung: Number(productGetters.getAverageRating(produkt, 'half')) || 0,
      bewertungen: Number(productGetters.getTotalReviews(produkt)) || 0,
      merkmale: merkmaleAus(produkt),
    };
  };

  const enthaelt = (itemId: string | number) => liste.value.some((e) => e.itemId === String(itemId));
  const voll = computed(() => liste.value.length >= LACCICO_VERGLEICH_HOECHSTENS);

  /** Nimmt den Artikel auf oder wieder heraus. Liefert false, wenn die Liste schon voll ist. */
  const umschalten = (produkt: Product): boolean => {
    laden();
    const itemId = String(productGetters.getItemId(produkt));
    if (enthaelt(itemId)) {
      liste.value = liste.value.filter((e) => e.itemId !== itemId);
    } else {
      if (voll.value) {
        return false;
      }
      liste.value = [...liste.value, eintragAus(produkt)];
    }
    speichern();
    return true;
  };

  const entfernen = (itemId: string) => {
    liste.value = liste.value.filter((e) => e.itemId !== itemId);
    speichern();
    if (!liste.value.length) {
      offen.value = false;
    }
  };

  const leeren = () => {
    liste.value = [];
    offen.value = false;
    speichern();
  };

  /**
   * Merkmale, die alle verglichenen Artikel haben (lückenhafte Zeilen wie „Für Ösenart“ bleiben weg, N 13.12.2026),
   * Farbe zuerst, sonst alphabetisch.
   */
  const merkmalZeilen = computed(() => {
    const alle = new Set<string>();
    for (const eintrag of liste.value) {
      Object.keys(eintrag.merkmale).forEach((m) => alle.add(m));
    }
    return [...alle].filter((m) => liste.value.every((e) => e.merkmale[m])).sort((a, b) => (a === MERKMAL_FARBE ? -1 : b === MERKMAL_FARBE ? 1 : a.localeCompare(b, 'de')));
  });

  return { liste, offen, voll, laden, enthaelt, umschalten, entfernen, leeren, merkmalZeilen };
};
