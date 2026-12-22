import type { LaccicoWarenwertStufe } from './types';

/**
 * Zeitlich begrenzte Aktion im Shop (XMAS Sale, Auftrag N 22.12.2026): 23.12.2026 00:00 bis einschließlich 04.01.2027.
 * Zusätzliche Stufe der Rabattstaffel auf den Nettowarenwert (Kundenklasse 2): 40 % ab 100 € brutto = 84,03 € netto.
 * Die Stufe muss genauso in Plenty stehen (Einrichtung › CRM › Klassen › Standard-Endkunden); der Code zeigt sie nur an.
 * Nach dem Ende verschwinden Banner, Stufe und Hinweise von selbst; Datei kann dann für die nächste Aktion umgeschrieben werden.
 * Vorschau vor dem Start: Adresse mit `?aktion=vorschau` (nur Anzeige, den Rabatt gibt allein Plenty).
 */
export const LACCICO_AKTION = {
  name: 'XMAS Sale',
  start: Date.parse('2026-12-23T00:00:00+01:00'),
  ende: Date.parse('2027-01-05T00:00:00+01:00'),
  stufe: { abNetto: 84.03, prozent: 40 } as LaccicoWarenwertStufe,
  abBrutto: 100,
};

export const laccicoAktionImZeitraum = (jetzt: number = Date.now()) =>
  jetzt >= LACCICO_AKTION.start && jetzt < LACCICO_AKTION.ende;

/**
 * Aktion aktiv (Zeitraum) oder als Vorschau über `?aktion=vorschau` angefordert. Die Vorschau wird beim ersten Aufruf
 * gemerkt (useState), weil der Shop den Adresszusatz nach dem Laden entfernt (geprüft 22.12. in Shop 6).
 */
export const useLaccicoAktion = () => {
  const route = useRoute();
  const vorschau = useState('laccicoAktionVorschau', () => route.query.aktion === 'vorschau');
  if (route.query.aktion === 'vorschau') {
    vorschau.value = true;
  }
  return computed(() => laccicoAktionImZeitraum() || vorschau.value);
};
