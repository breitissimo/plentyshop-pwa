/**
 * LACCICO (N 14.12.2026): Farbleiste unter dem Hauptbild der Artikelansicht.
 * Lädt die Farbwelt-Kategorien (wie im Hauptmenü „Farbwelten“) einmal je Besuch und findet die Farbwelt des Artikels.
 * Nur andere Farben derselben Serie (Linie) in dieser Farbwelt, nicht alle Serien (N 14.12.2026: „das ist overkill“).
 */
import type { Product } from '@plentymarkets/shop-api';
import { productGetters } from '@plentymarkets/shop-api';
import type { LaccicoFarbraumEintrag, LaccicoFarbraumTreffer, LaccicoFarbraumZustand } from './types';

/** Farbwelten in Menüreihenfolge: Schwarz, Grau, Braun/Beige, Blau, Rot/Rosa, Orange, Gelb, Grün, Weiß/Creme */
export const LACCICO_FARBWELTEN = [748, 755, 749, 750, 751, 754, 752, 753, 747];
const JE_ABRUF = 100;
const LINIE = /\b([A-Z]\d-[A-Z]{2})\b/;

export const useLaccicoFarbraum = () => {
  const zustand = useState<LaccicoFarbraumZustand>('laccicoFarbraum', () => ({ geladen: false, welten: {} }));
  const laedt = useState<boolean>('laccicoFarbraumLaedt', () => false);
  const localePath = useLocalizedPath();

  const eintragAus = (produkt: Product): LaccicoFarbraumEintrag => {
    const itemId = String(productGetters.getItemId(produkt));
    const variationId = String(productGetters.getVariationId(produkt));
    const basis = `/${productGetters.getUrlPath(produkt)}_${itemId}`;
    const name = productGetters.getName(produkt);
    return {
      itemId,
      variationId,
      pfad: localePath(productGetters.shouldAppendVariationToLink(produkt) ? `${basis}_${variationId}` : basis),
      name,
      bild: productGetters.getCoverImagePreview(produkt) || productGetters.getCoverImage(produkt),
      linie: name.match(LINIE)?.[1] ?? '',
    };
  };

  /** Alle Farbwelten laden (einmal je Besuch, nur im Browser). */
  const laden = async () => {
    if (!import.meta.client || zustand.value.geladen || laedt.value) {
      return;
    }
    laedt.value = true;
    try {
      const welten: Record<number, LaccicoFarbraumEintrag[]> = {};
      await Promise.all(
        LACCICO_FARBWELTEN.map(async (kategorieId) => {
          const antwort = await useSdk().plentysystems.getFacet({
            type: 'category',
            categoryId: String(kategorieId),
            itemsPerPage: JE_ABRUF,
          });
          // ein Bild je Artikel (auch wenn die Kategorie mehrere Varianten liefert), Artikel ohne Bild weglassen
          const gesehen = new Set<string>();
          welten[kategorieId] = (antwort.data?.products ?? []).map(eintragAus).filter((e) => {
            if (!e.bild || gesehen.has(e.itemId)) {
              return false;
            }
            gesehen.add(e.itemId);
            return true;
          });
        }),
      );
      zustand.value = { geladen: true, welten };
    } catch (fehler) {
      // ohne Farbwelten keine Leiste; die Seite funktioniert unverändert
      console.warn('[LACCICO] Farbleiste: Farbwelten nicht geladen', fehler);
    } finally {
      laedt.value = false;
    }
  };

  /** Farbwelt des Artikels und die anderen Farben seiner Serie darin; null, wenn es keine gibt. */
  const fuerArtikel = (itemId: string): LaccicoFarbraumTreffer | null => {
    for (const kategorieId of LACCICO_FARBWELTEN) {
      const liste = zustand.value.welten[kategorieId] ?? [];
      const selbst = liste.find((e) => e.itemId === itemId);
      if (!selbst) {
        continue;
      }
      const gleicheLinie = selbst.linie ? liste.filter((e) => e.itemId !== itemId && e.linie === selbst.linie) : [];
      // steht der Artikel in zwei Farbwelten, zählt die erste mit weiteren Farben seiner Serie
      if (gleicheLinie.length) {
        return { kategorieId, linie: selbst.linie, eintraege: gleicheLinie };
      }
    }
    return null;
  };

  return { zustand, laden, fuerArtikel };
};
