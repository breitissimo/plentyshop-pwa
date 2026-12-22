import type { Product } from '@plentymarkets/shop-api';
import { productGetters } from '@plentymarkets/shop-api';
import type { LaccicoKartenPreis, LaccicoWarenwertStufe } from './types';
import { LACCICO_AKTION, laccicoAktionImZeitraum } from './laccicoAktion';

/**
 * Preis auf der Artikelkarte (N 19.11.2026): Preis für 1 Paar, kein „ab“ mit dem günstigsten Mengenpreis.
 * Streichpreis und „−x %“ nur, wenn § 11 PAngV erfüllt ist (N 04.12.2026: „Der Streichpreis wird ersatzlos gestrichen
 * und nur angewendet, wenn er die Bedingungen erfüllt“): bei einem echten Sonderangebot (Preis 45) und nur gegen den
 * niedrigsten Preis der letzten 30 Tage, den Plenty liefert. Liegt dieser nicht über dem Angebotspreis (Plenty rechnet
 * den laufenden Preis mit ein, Befund 22.11.), ist die Bedingung nicht belegt: kein Streichpreis. Kein UVP-Vergleich.
 */
export const laccicoKartenPreis = (product: Product): LaccicoKartenPreis => {
  const normal = productGetters.getPrice(product) ?? 0;
  const angebot = productGetters.getSpecialOffer(product);
  const istAngebot = Boolean(angebot && angebot < normal);
  const preis = istAngebot ? (angebot as number) : normal;
  const tiefst30 = Number(productGetters.getLowestPrice(product)) || 0;
  const durchgestrichen = istAngebot && tiefst30 > preis + 0.005 ? Math.min(normal, tiefst30) : 0;
  return { preis, durchgestrichen, prozent: laccicoProzent(preis, durchgestrichen) };
};

/** Ersparnis in ganzen Prozent gegenüber dem durchgestrichenen Preis (0, wenn keiner da ist). */
export const laccicoProzent = (preis: number, durchgestrichen: number) =>
  durchgestrichen > preis && durchgestrichen > 0 ? Math.round((1 - preis / durchgestrichen) * 100) : 0;

/**
 * Rabattstaffel auf den Nettowarenwert der Kundenklasse 2 „Standard-Endkunden“ (Plenty `discountTypeScales.scaleItemSumNet`,
 * gelesen 24.11.2026, erste Stufe 6,73 seit 20.12.: bei 6,72 bekam ein Paar zu 7,99 € = 6,71 netto schon 5 %; brutto entspricht das 8 / 12 / 16 / 25 €). Ändert N die Staffel in Plenty, hier und im Text von
 * `LaccicoPreisHinweis` nachziehen.
 */
export const LACCICO_WARENWERT_STAFFEL: LaccicoWarenwertStufe[] = [
  { abNetto: 21, prozent: 20 },
  { abNetto: 13.44, prozent: 12 },
  { abNetto: 10.08, prozent: 8 },
  { abNetto: 6.73, prozent: 5 },
];

/**
 * Staffel mit der Stufe einer laufenden Aktion (`LACCICO_AKTION`), höchste Stufe zuerst.
 * @param aktionAktiv Aktion anzeigen (Zeitraum oder Vorschau); ohne Angabe zählt nur der Zeitraum.
 */
export const laccicoWarenwertStaffel = (aktionAktiv: boolean = laccicoAktionImZeitraum()): LaccicoWarenwertStufe[] =>
  aktionAktiv ? [LACCICO_AKTION.stufe, ...LACCICO_WARENWERT_STAFFEL] : LACCICO_WARENWERT_STAFFEL;

/** Mehrwertsteuer, mit der die Bruttopreise der Kachel auf den Nettowarenwert zurückgerechnet werden (Deutschland). */
const LACCICO_MWST = 1.19;

/**
 * Endkunden-Preis auf der Kachel für die gewählte Menge (Zettel N 24.11.2026): Die Rabattstaffel gilt im Warenkorb
 * auf den Warenwert; die Kachel zeigt schon vorher, was ein Paar bei dieser Menge kostet (ohne Streichpreis, N 04.12.).
 */
export const laccicoEndkundenPreis = (
  basis: LaccicoKartenPreis,
  menge: number,
  aktionAktiv: boolean = laccicoAktionImZeitraum(),
): LaccicoKartenPreis => {
  const warenwertNetto = (basis.preis * Math.max(1, menge)) / LACCICO_MWST;
  const stufe = laccicoWarenwertStaffel(aktionAktiv).find((s) => warenwertNetto >= s.abNetto - 0.005);
  if (!stufe) {
    return basis;
  }
  const preis = Math.round(basis.preis * (1 - stufe.prozent / 100) * 100) / 100;
  // Mengenrabatt senkt den Preis je Paar, der angezeigt wird; er ist keine Preisermäßigung der Ware und bekommt keinen
  // Streichpreis (N 04.12.2026). Ein belegter Angebots-Streichpreis bleibt mit seiner Prozentangabe stehen.
  return { preis, durchgestrichen: basis.durchgestrichen, prozent: basis.prozent };
};

/** Sterne nur zeigen, wenn es Bewertungen gibt (Ceres zeigt bei 0 Bewertungen keine Sterne). */
export const laccicoSterneZeigen = (product: Product) => (productGetters.getTotalReviews(product) ?? 0) > 0;

/**
 * Verfügbarkeit für die Produktdaten an Google (Livegang 6.6, 05.12.2026). Shop 6 hat keine Zuordnung in den
 * SEO-Einstellungen (Plenty liefert `mappedAvailability` leer); dann gilt die Zuordnung aus Ceres
 * (Ceres-Einstellung availability.mapping: 1 = InStock, 2 = OutOfStock). Ist nichts verkäuflich, OutOfStock.
 */
export const LACCICO_VERFUEGBARKEIT_SCHEMA: Record<number, string> = {
  1: 'https://schema.org/InStock',
  2: 'https://schema.org/OutOfStock',
};
export const laccicoVerfuegbarkeitSchema = (product: Product, ausPlenty: string): string => {
  if (ausPlenty) {
    return ausPlenty;
  }
  if (!productGetters.isSalable(product)) {
    return 'https://schema.org/OutOfStock';
  }
  return LACCICO_VERFUEGBARKEIT_SCHEMA[Number(productGetters.getAvailabilityId(product))] ?? 'https://schema.org/InStock';
};
