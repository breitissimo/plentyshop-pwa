/**
 * Eigene Serienbilder im Megamenü „Form & Durchmesser“ (N 04.12.2026, Quelle 07_Shop/Bilder/Hauptmenü_F&D, 320 × 320 px WebP).
 * Schlüssel = Plenty-Kategorie der Linie. Fehlt eine Linie hier, zeigt das Menü den Bestseller Nr. 1.
 */
export const LACCICO_SERIENBILDER: Record<number, string> = {
  709: '/_nuxt-plenty/laccico/form/r2-cs.webp',
  724: '/_nuxt-plenty/laccico/form/r2-sl.webp',
  735: '/_nuxt-plenty/laccico/form/r3-cs.webp',
  736: '/_nuxt-plenty/laccico/form/f3-cs.webp',
  737: '/_nuxt-plenty/laccico/form/f4-cs.webp',
  705: '/_nuxt-plenty/laccico/form/f6-cs.webp',
  702: '/_nuxt-plenty/laccico/form/f6-xr.webp',
};

/** Kategorien, die als Knöpfe unter den Serienbildern stehen: 587 Restposten, 687 3er Pack (N 04.12.2026). */
export const LACCICO_MENUE_KNOEPFE = [587, 687];

/** Kürzel der Linien, steht unter dem Serienbild im Stil-Menü (sprachunabhängig, Zettel N 04.12.2026). */
export const LACCICO_SERIEN_KUERZEL: Record<number, string> = {
  709: 'R2-CS',
  724: 'R2-SL',
  735: 'R3-CS',
  736: 'F3-CS',
  737: 'F4-CS',
  705: 'F6-CS',
  702: 'F6-XR',
};

/**
 * Stil-Kategorien im Hauptmenü: unter dem Bannerbild die passenden Serien, Klick führt direkt in die Linie unter Form & Durchmesser (Zettel N 04.12.2026).
 * 729 Business & Elegant nach Zettel N; 728 Sneaker & Freizeit nach der Zuordnung in Plenty; 730 Stiefel & Outdoor ohne F3/F4 (N 04.12.: keine Outdoor-Senkel). Plenty-Kategorien müssen aufgeräumt werden.
 */
export const LACCICO_STIL_SERIEN: Record<number, number[]> = {
  729: [709, 724, 736],
  728: [735, 737, 705, 702],
  730: [735, 705, 702],
};

/** Breite des Stil-Menüs in px: Banner 144 px oder die Serienzeile (je 96 px, Abstand 12 px), was breiter ist. */
export function laccicoStilBreite(anzahlSerien: number): number {
  return Math.max(144, anzahlSerien * 96 + Math.max(0, anzahlSerien - 1) * 12);
}
