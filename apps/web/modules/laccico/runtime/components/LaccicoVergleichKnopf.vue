<template>
  <!-- LACCICO (N 13.12.2026): Artikel zum Vergleich hinzufügen/herausnehmen; Kachel nur Symbol, Artikelseite mit Text -->
  <button
    type="button"
    class="laccico-herz laccico-vergleich-knopf"
    :class="{ gemerkt: drin, 'mit-text': mitText }"
    :data-hinweis="hinweis"
    :aria-label="hinweis"
    :aria-pressed="drin"
    data-testid="laccico-vergleich-knopf"
    @click.prevent.stop="klick"
  >
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
      <path d="M7 4v13M7 17l-3-3M7 17l3-3M17 20V7M17 7l-3 3M17 7l3 3" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    <span v-if="mitText" class="laccico-vergleich-knopf-text">{{ drin ? text.imVergleich : text.kurz }}</span>
  </button>
</template>

<script setup lang="ts">
import type { Product } from '@plentymarkets/shop-api';
import { productGetters } from '@plentymarkets/shop-api';
import { useLaccicoVergleich } from '../utils/laccicoVergleich';
import { useLaccicoVergleichTexte } from '../utils/laccicoVergleichTexte';

const props = defineProps<{ product: Product; mitText?: boolean }>();
const vergleich = useLaccicoVergleich();
const text = useLaccicoVergleichTexte();
const zuViel = ref(false);

onMounted(vergleich.laden);
const drin = computed(() => vergleich.enthaelt(productGetters.getItemId(props.product)));
const hinweis = computed(() => {
  if (drin.value) {
    return text.value.herausnehmen;
  }
  return zuViel.value || vergleich.voll.value ? text.value.voll : text.value.aufnehmen;
});

const klick = () => {
  zuViel.value = !vergleich.umschalten(props.product);
};
</script>
