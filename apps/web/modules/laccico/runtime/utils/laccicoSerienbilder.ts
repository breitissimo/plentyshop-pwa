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
