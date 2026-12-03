<template>
  <!-- Zettel N 03.12.2026: Filter auf der Wunschliste, damit Kunden ihre Auswahl sortieren können -->
  <div class="laccico-wunschfilter" data-testid="laccico-wunschfilter">
    <label class="laccico-wunschfilter-sortierung">
      <span>{{ text.sortieren }}</span>
      <select :value="wahl.sortierung" data-testid="laccico-wunschfilter-sortierung" @change="sortierungSetzen">
        <option v-for="(name, wert) in text.sortierungen" :key="wert" :value="wert">{{ name }}</option>
      </select>
    </label>
    <div v-if="serien.length > 1" class="laccico-wunschfilter-gruppe" data-testid="laccico-wunschfilter-serien">
      <span class="laccico-wunschfilter-titel">{{ text.serie }}</span>
      <button
        v-for="s in serien"
        :key="s"
        type="button"
        :class="{ aktiv: wahl.serien.includes(s) }"
        :aria-pressed="wahl.serien.includes(s)"
        @click="umschalten('serien', s)"
      >
        {{ s }}
      </button>
    </div>
    <div v-if="farben.length > 1" class="laccico-wunschfilter-gruppe" data-testid="laccico-wunschfilter-farben">
      <span class="laccico-wunschfilter-titel">{{ text.farbe }}</span>
      <button
        v-for="f in farben"
        :key="f"
        type="button"
        :class="{ aktiv: wahl.farben.includes(f) }"
        :aria-pressed="wahl.farben.includes(f)"
        @click="umschalten('farben', f)"
      >
        {{ f }}
      </button>
    </div>
    <div class="laccico-wunschfilter-fuss">
      <span data-testid="laccico-wunschfilter-anzahl">{{ text.anzahl.replace('{n}', String(gezeigt)).replace('{m}', String(products.length)) }}</span>
      <button v-if="wahl.serien.length || wahl.farben.length" type="button" class="laccico-wunschfilter-zurueck" @click="zuruecksetzen">
        {{ text.alle }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Product } from '@plentymarkets/shop-api';
import { laccicoWunschWerte } from '../utils/laccicoWunschliste';
import type { LaccicoWunschSortierung, LaccicoWunschWahl } from '../utils/types';

/** Sortierung und Filter (Serie, Farbe) über der Wunschliste; Werte nur aus den gemerkten Artikeln. */
const props = defineProps<{ products: Product[]; gezeigt: number }>();
const wahl = defineModel<LaccicoWunschWahl>({ required: true });
const { locale } = useI18n();

const TEXTE = {
  de: {
    sortieren: 'Sortieren:',
    sortierungen: { serie: 'Serie', farbe: 'Farbe A–Z', preisAuf: 'Preis aufsteigend', preisAb: 'Preis absteigend' },
    serie: 'Serie:',
    farbe: 'Farbe:',
    anzahl: '{n} von {m} Artikeln',
    alle: 'Alle zeigen',
  },
  en: {
    sortieren: 'Sort by:',
    sortierungen: { serie: 'Series', farbe: 'Colour A–Z', preisAuf: 'Price ascending', preisAb: 'Price descending' },
    serie: 'Series:',
    farbe: 'Colour:',
    anzahl: '{n} of {m} articles',
    alle: 'Show all',
  },
  fr: {
    sortieren: 'Trier :',
    sortierungen: { serie: 'Série', farbe: 'Couleur A–Z', preisAuf: 'Prix croissant', preisAb: 'Prix décroissant' },
    serie: 'Série :',
    farbe: 'Couleur :',
    anzahl: '{n} sur {m} articles',
    alle: 'Tout afficher',
  },
} as const;
const text = computed(() => TEXTE[(locale.value as keyof typeof TEXTE) in TEXTE ? (locale.value as keyof typeof TEXTE) : 'de']);

const serien = computed(() => laccicoWunschWerte(props.products, 'serie'));
const farben = computed(() => laccicoWunschWerte(props.products, 'farbe'));

const sortierungSetzen = (e: Event) => {
  wahl.value = { ...wahl.value, sortierung: (e.target as HTMLSelectElement).value as LaccicoWunschSortierung };
};
const umschalten = (feld: 'serien' | 'farben', wert: string) => {
  const liste = wahl.value[feld];
  wahl.value = { ...wahl.value, [feld]: liste.includes(wert) ? liste.filter((x) => x !== wert) : [...liste, wert] };
};
const zuruecksetzen = () => {
  wahl.value = { ...wahl.value, serien: [], farben: [] };
};

/** Gemerkte Werte, die nach dem Entfernen eines Artikels nicht mehr vorkommen, aus der Wahl nehmen */
watch([serien, farben], ([s, f]) => {
  const serienNeu = wahl.value.serien.filter((x) => s.includes(x));
  const farbenNeu = wahl.value.farben.filter((x) => f.includes(x));
  if (serienNeu.length !== wahl.value.serien.length || farbenNeu.length !== wahl.value.farben.length) {
    wahl.value = { ...wahl.value, serien: serienNeu, farben: farbenNeu };
  }
});
</script>
