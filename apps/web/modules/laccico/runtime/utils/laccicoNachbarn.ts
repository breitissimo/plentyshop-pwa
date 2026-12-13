/**
 * LACCICO (N 13.12.2026): Vorheriger/Nächster Artikel in Artikelfenster und Artikelseite, im Kreis durch die Kategorie.
 * Die Kategorieansicht (ItemGrid) merkt sich Pfad, Sortierung und Filter; die Artikelliste wird bei Bedarf
 * einmal vollständig geladen (100 je Abruf). Ohne gemerkte Kategorie gilt die Kategorie aus den Brotkrumen.
 */
import type { Product } from '@plentymarkets/shop-api';
import { productGetters } from '@plentymarkets/shop-api';
import type { LaccicoNachbarEintrag, LaccicoNachbarQuelle, LaccicoNachbarZustand } from './types';

const JE_ABRUF = 100;
const HOECHSTENS_ABRUFE = 10;

export const useLaccicoNachbarn = () => {
  const zustand = useState<LaccicoNachbarZustand>('laccicoNachbarn', () => ({ quelle: null, schluessel: '', eintraege: [] }));
  const gemerkt = useState<LaccicoNachbarQuelle | null>('laccicoNachbarnKategorie', () => null);
  const laedt = useState<string>('laccicoNachbarnLaedt', () => '');
  const localePath = useLocalizedPath();

  /** Von der Kategorieansicht aufgerufen: aus dieser Kategorie (mit Filtern) wird geblättert. */
  const kategorieMerken = (quelle: LaccicoNachbarQuelle) => {
    gemerkt.value = { kategoriePfad: quelle.kategoriePfad, sort: quelle.sort, facets: quelle.facets || undefined };
  };

  const eintragAus = (produkt: Product): LaccicoNachbarEintrag => {
    const itemId = String(productGetters.getItemId(produkt));
    const variationId = String(productGetters.getVariationId(produkt));
    const basis = `/${productGetters.getUrlPath(produkt)}_${itemId}`;
    const pfad = localePath(productGetters.shouldAppendVariationToLink(produkt) ? `${basis}_${variationId}` : basis);
    return { itemId, variationId, pfad };
  };

  /** Lädt alle Artikel der Quelle in Anzeigereihenfolge (einmal je Quelle). */
  const listeLaden = async (quelle: LaccicoNachbarQuelle) => {
    const schluessel = JSON.stringify(quelle);
    if (zustand.value.schluessel === schluessel || laedt.value === schluessel) {
      return;
    }
    laedt.value = schluessel;
    const eintraege: LaccicoNachbarEintrag[] = [];
    try {
      for (let seite = 1; seite <= HOECHSTENS_ABRUFE; seite++) {
        const antwort = await useSdk().plentysystems.getFacet({
          categoryUrlPath: quelle.kategoriePfad,
          sort: quelle.sort,
          facets: quelle.facets,
          page: seite,
          itemsPerPage: JE_ABRUF,
        });
        const produkte = antwort.data?.products ?? [];
        eintraege.push(...produkte.map(eintragAus));
        const gesamt = Number(antwort.data?.pagination?.totals) || 0;
        if (!produkte.length || eintraege.length >= gesamt) {
          break;
        }
      }
      zustand.value = { quelle, schluessel, eintraege };
    } catch (fehler) {
      // ohne Liste keine Zeile; die Seite funktioniert unverändert
      console.warn('[LACCICO] Vorheriger/Nächster: Kategorieliste nicht geladen', fehler);
    } finally {
      if (laedt.value === schluessel) {
        laedt.value = '';
      }
    }
  };

  /**
   * Sorgt dafür, dass eine Liste zum Artikel da ist: zuerst die gemerkte Kategorie (wenn der Artikel darin steht),
   * sonst die Kategorie aus den Brotkrumen.
   */
  const fuerArtikel = async (itemId: string, ersatzKategorie?: string) => {
    const enthaelt = () => zustand.value.eintraege.some((e) => e.itemId === itemId);
    if (gemerkt.value) {
      await listeLaden(gemerkt.value);
      if (enthaelt()) {
        return;
      }
    }
    if (ersatzKategorie) {
      const { getSetting } = useSiteSettings('defaultSortingOption');
      await listeLaden({ kategoriePfad: ersatzKategorie, sort: getSetting() || undefined });
    }
  };

  /** Nachbarn im Kreis: nach dem letzten kommt der erste. */
  const nachbarn = (itemId: string) => {
    const liste = zustand.value.eintraege;
    const i = liste.findIndex((e) => e.itemId === itemId);
    if (i < 0 || liste.length < 2) {
      return null;
    }
    return {
      vorher: liste[(i - 1 + liste.length) % liste.length]!,
      nachher: liste[(i + 1) % liste.length]!,
      position: i + 1,
      anzahl: liste.length,
    };
  };

  return { kategorieMerken, fuerArtikel, nachbarn, zustand };
};
