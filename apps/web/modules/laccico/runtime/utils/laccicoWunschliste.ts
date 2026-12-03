import type { Product } from '@plentymarkets/shop-api';
import { laccicoKartenPreis } from './laccicoKarte';
import type { LaccicoWunschMerkmale, LaccicoWunschWahl } from './types';

/** Serie aus dem Artikelnamen („… – Laccico R2-CS Schwarz“ → „R2-CS“); ohne Kürzel: leer */
const SERIE_MUSTER = /\b([RF]\d-[A-Z]{2})\b/;
/** Name des Farb-Attributs in Plenty */
const FARB_ATTRIBUT = 'Colour';

/** Serie, Farbe und Preis eines Artikels der Wunschliste (Zettel N 03.12.2026). */
export const laccicoWunschMerkmale = (product: Product): LaccicoWunschMerkmale => {
  const name = product.texts?.name1 ?? '';
  const farbe = (product.attributes ?? []).find((a) => a.attribute?.backendName === FARB_ATTRIBUT)?.value?.names?.name ?? '';
  return { serie: SERIE_MUSTER.exec(name)?.[1] ?? '', farbe, preis: laccicoKartenPreis(product).preis };
};

/** Alle Werte einer Eigenschaft, die auf der Liste vorkommen, sortiert und ohne leere. */
export const laccicoWunschWerte = (products: Product[], feld: 'serie' | 'farbe'): string[] =>
  [...new Set(products.map((p) => laccicoWunschMerkmale(p)[feld]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de'));

/** Wunschliste nach der Wahl filtern und sortieren; die Liste selbst bleibt unverändert. */
export const laccicoWunschOrdnen = (products: Product[], wahl: LaccicoWunschWahl): Product[] => {
  const zeilen = products
    .map((product) => ({ product, m: laccicoWunschMerkmale(product) }))
    .filter(({ m }) => (!wahl.serien.length || wahl.serien.includes(m.serie)) && (!wahl.farben.length || wahl.farben.includes(m.farbe)));
  const vergleich = {
    serie: (a: LaccicoWunschMerkmale, b: LaccicoWunschMerkmale) => a.serie.localeCompare(b.serie, 'de') || a.farbe.localeCompare(b.farbe, 'de'),
    farbe: (a: LaccicoWunschMerkmale, b: LaccicoWunschMerkmale) => a.farbe.localeCompare(b.farbe, 'de') || a.serie.localeCompare(b.serie, 'de'),
    preisAuf: (a: LaccicoWunschMerkmale, b: LaccicoWunschMerkmale) => a.preis - b.preis,
    preisAb: (a: LaccicoWunschMerkmale, b: LaccicoWunschMerkmale) => b.preis - a.preis,
  }[wahl.sortierung];
  return zeilen.sort((a, b) => vergleich(a.m, b.m)).map(({ product }) => product);
};
