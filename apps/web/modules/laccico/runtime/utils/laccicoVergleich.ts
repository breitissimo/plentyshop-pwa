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
const SPEICHER = 'laccicoVergleich';
const MERKMAL_FARBE = 'Farbe';
const INTERNE_MERKMALE = new Set(['Modell']);

const merkmaleAus = (produkt: Product): Record<string, string> => {
  const merkmale: Record<string, string> = {};
  for (const tag of produkt.tags ?? []) {
    const text = tag.names?.name?.trim() ?? '';
    if (!text) {
      continue;
    }
    const trenner = text.indexOf(':');
    if (trenner < 0) {
      merkmale[MERKMAL_FARBE] = merkmale[MERKMAL_FARBE] ? `${merkmale[MERKMAL_FARBE]}, ${text}` : text;
      continue;
    }
    const merkmal = text.slice(0, trenner).trim();
    const wert = text.slice(trenner + 1).trim();
    if (merkmal && wert && !INTERNE_MERKMALE.has(merkmal)) {
      merkmale[merkmal] = merkmale[merkmal] ? `${merkmale[merkmal]}, ${wert}` : wert;
    }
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

  /** Alle Merkmale, die mindestens ein Artikel hat, in fester Reihenfolge (Farbe zuerst). */
  const merkmalZeilen = computed(() => {
    const alle = new Set<string>();
    for (const eintrag of liste.value) {
      Object.keys(eintrag.merkmale).forEach((m) => alle.add(m));
    }
    return [...alle].sort((a, b) => (a === MERKMAL_FARBE ? -1 : b === MERKMAL_FARBE ? 1 : a.localeCompare(b, 'de')));
  });

  return { liste, offen, voll, laden, enthaelt, umschalten, entfernen, leeren, merkmalZeilen };
};
