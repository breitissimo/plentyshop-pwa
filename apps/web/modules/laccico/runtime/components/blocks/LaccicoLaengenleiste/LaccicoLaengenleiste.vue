<template>
  <div class="laccico-laengenleiste" data-testid="laccico-laengenleiste">
    <!-- N 03.12.2026: Hinweis als Text statt Info-Tooltip, ohne Überschrift; „Alle Längen“ ist jetzt „Zurücksetzen“ (hinten, nur aktiv mit Wahl) -->
    <p class="laccico-laengenleiste-text">{{ text.hinweis }}</p>
    <button v-for="l in laengen" :key="l" type="button" :class="{ aktiv: gewaehlt === l }" @click="gewaehlt = l">
      {{ l }}
    </button>
    <button
      type="button"
      class="laccico-laengenleiste-zurueck"
      :disabled="!gewaehlt"
      data-testid="laccico-laengenleiste-zurueck"
      @click="gewaehlt = ''"
    >
      {{ text.zuruecksetzen }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { LACCICO_LAENGEN } from '../../../utils/laccicoLaenge';
import laengenJeKategorie from '../../../utils/laengenJeKategorie.json';

/** Längenleiste über der Artikelliste: „Alle Längen“ oder eine Länge für alle Kacheln (N 19.11.2026). */
defineProps<{ content?: Record<string, unknown> }>();
const { locale } = useI18n();
const { gewaehlt } = useLaccicoLaenge();
const { data: produkte } = useProducts();
/**
 * Nur Längen, die es in dieser Kategorie gibt (aktive Varianten, unabhängig vom Bestand; Liste je Kategorie aus Plenty,
 * Skript `PWA\Skripte\laengen_je_kategorie.ps1`). Ohne Eintrag: alle Standardlängen.
 */
const laengen = computed(() => {
  const kategorieId = String((produkte.value as { category?: { id?: number } })?.category?.id ?? '');
  const liste = (laengenJeKategorie as Record<string, string[]>)[kategorieId];
  return liste?.length ? liste : LACCICO_LAENGEN;
});
// Gewählte Länge zurücksetzen, wenn es sie in dieser Kategorie nicht gibt
watch(laengen, (liste) => {
  if (gewaehlt.value && !liste.includes(gewaehlt.value)) {
    gewaehlt.value = '';
  }
}, { immediate: true });
const TEXTE = {
  de: { titel: 'Länge:', zuruecksetzen: 'Zurücksetzen', hinweis: 'Wählen Sie hier eine Länge für alle Artikel dieser Seite. Sie ist dann bei jedem Artikel schon eingestellt, und Sie müssen nur noch in den Warenkorb legen.' },
  en: { titel: 'Length:', zuruecksetzen: 'Reset', hinweis: 'Pick a length here for all articles on this page. It is then preselected on every article, and you only need to add it to the cart.' },
  fr: { titel: 'Longueur :', zuruecksetzen: 'Réinitialiser', hinweis: 'Choisissez ici une longueur pour tous les articles de cette page. Elle est alors présélectionnée sur chaque article, il ne reste qu’à l’ajouter au panier.' },
} as const;
const text = computed(() => TEXTE[(locale.value as keyof typeof TEXTE) in TEXTE ? (locale.value as keyof typeof TEXTE) : 'de']);
</script>
