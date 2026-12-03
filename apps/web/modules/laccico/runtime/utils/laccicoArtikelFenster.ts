/**
 * LACCICO (N 03.12.2026, Vorbild Knuspr): Artikelansicht als Fenster über der Kategorie.
 * Klick auf eine Kachel öffnet den Artikel in einem Fenster; die Adresszeile zeigt die Artikeladresse
 * (teilen/neu laden ergibt die normale Artikelseite). Schließen per Klick daneben, „×“, Esc oder Zurück-Taste.
 * Längenwechsel im Fenster lädt nur die Variante nach (kein Seitenwechsel), siehe useProductAttributes.changeVariationId.
 */
import type { LaccicoFensterZustand } from './types';

const MERKER = 'laccicoArtikelFenster';

export const useLaccicoArtikelFenster = () => {
  const zustand = useState<LaccicoFensterZustand>('laccicoArtikelFenster', () => ({
    offen: false,
    itemId: '',
    variationId: '',
    pfad: '',
    nummer: 0,
  }));

  const eigenerVerlaufseintrag = () =>
    import.meta.client && Boolean((globalThis.history?.state as Record<string, unknown> | null)?.[MERKER]);

  /** Öffnet den Artikel im Fenster. Liefert false, wenn das Fenster hier nicht passt (dann normal verlinken). */
  const oeffnen = (itemId: string | number, variationId: string | number | undefined, pfad: string): boolean => {
    if (!import.meta.client || !itemId) return false;
    const neu = !zustand.value.offen;
    zustand.value = {
      offen: true,
      itemId: String(itemId),
      variationId: variationId ? String(variationId) : '',
      pfad,
      nummer: zustand.value.nummer + 1,
    };
    const state = { ...(globalThis.history.state ?? {}), [MERKER]: true };
    if (neu || !eigenerVerlaufseintrag()) globalThis.history.pushState(state, '', pfad);
    else globalThis.history.replaceState(state, '', pfad);
    return true;
  };

  /** Fenster zu; war die Artikeladresse eingetragen, einen Schritt zurück (Adresse der Kategorie). */
  const schliessen = () => {
    if (!zustand.value.offen) return;
    if (eigenerVerlaufseintrag()) {
      globalThis.history.back(); // popstate schließt das Fenster
    } else {
      zustand.value.offen = false;
    }
  };

  /** Nur den Zustand zurücksetzen (nach Zurück-Taste oder Seitenwechsel), ohne Verlauf anzufassen. */
  const zuruecksetzen = () => {
    zustand.value.offen = false;
  };

  /** Adresse nach Längenwechsel im Fenster anpassen (ersetzt den Eintrag, kein neuer Verlaufsschritt). */
  const adresseSetzen = (pfad: string) => {
    if (!import.meta.client || !zustand.value.offen) return;
    zustand.value.pfad = pfad;
    globalThis.history.replaceState({ ...(globalThis.history.state ?? {}), [MERKER]: true }, '', pfad);
  };

  return {
    zustand,
    istOffen: computed(() => zustand.value.offen),
    oeffnen,
    schliessen,
    zuruecksetzen,
    adresseSetzen,
    eigenerVerlaufseintrag,
  };
};
