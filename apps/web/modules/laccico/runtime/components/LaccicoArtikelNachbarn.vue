<template>
  <!-- LACCICO (N 13.12.2026): dezente Zeile „‹ Vorheriger · n / m · Nächster ›“, blättert im Kreis durch die Kategorie -->
  <nav v-if="paar" class="laccico-nachbarn" :aria-label="text.titel" data-testid="laccico-nachbarn">
    <a :href="paar.vorher.pfad" class="laccico-nachbarn-link" rel="prev" data-testid="laccico-nachbar-vorher" @click="gehe($event, paar.vorher)">
      <span aria-hidden="true">‹</span> {{ text.vorher }}
    </a>
    <span class="laccico-nachbarn-zahl">{{ paar.position }} / {{ paar.anzahl }}</span>
    <a :href="paar.nachher.pfad" class="laccico-nachbarn-link" rel="next" data-testid="laccico-nachbar-nachher" @click="gehe($event, paar.nachher)">
      {{ text.nachher }} <span aria-hidden="true">›</span>
    </a>
  </nav>
</template>

<script setup lang="ts">
import type { LaccicoNachbarEintrag } from '../utils/types';
import { useLaccicoNachbarn } from '../utils/laccicoNachbarn';
import { useLaccicoArtikelFenster } from '../utils/laccicoArtikelFenster';

// Props wie LaccicoArtikelNachbarnProps (utils/types.ts); hier ausgeschrieben, weil der Vue-Compiler Typen aus dem Modul nicht auflöst
const props = defineProps<{ itemId: string | number; ersatzKategorie?: string; imFenster?: boolean }>();
const { locale } = useI18n();
const { fuerArtikel, nachbarn, zustand } = useLaccicoNachbarn();
const fenster = useLaccicoArtikelFenster();

const TEXTE = {
  de: { titel: 'Weitere Artikel der Kategorie', vorher: 'Vorheriger', nachher: 'Nächster' },
  en: { titel: 'More products in this category', vorher: 'Previous', nachher: 'Next' },
  fr: { titel: 'Autres articles de la catégorie', vorher: 'Précédent', nachher: 'Suivant' },
} as const;
const text = computed(() => TEXTE[(locale.value as keyof typeof TEXTE) in TEXTE ? (locale.value as keyof typeof TEXTE) : 'de']);

const artikel = computed(() => String(props.itemId || ''));
// zustand.eintraege als Abhängigkeit, damit die Zeile erscheint, sobald die Liste geladen ist
const paar = computed(() => (zustand.value.eintraege.length && artikel.value ? nachbarn(artikel.value) : null));

const laden = () => {
  if (artikel.value) {
    fuerArtikel(artikel.value, props.ersatzKategorie);
  }
};
onMounted(laden);
watch(() => [artikel.value, props.ersatzKategorie], laden);

/** Im Fenster: Fenster zeigt den Nachbarn; auf der Artikelseite: normaler Seitenwechsel ohne Neuladen. */
const gehe = async (e: MouseEvent, ziel: LaccicoNachbarEintrag) => {
  if (e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
    return;
  }
  e.preventDefault();
  if (props.imFenster && fenster.oeffnen(ziel.itemId, ziel.variationId, ziel.pfad)) {
    return;
  }
  await navigateTo(ziel.pfad);
};
</script>
