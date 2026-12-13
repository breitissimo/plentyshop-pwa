<template>
  <!-- LACCICO (N 13.12.2026): Bitte um Bewertung in der Bestellbestätigung – Google-Profil und je Artikel ein Link
       zur Bewertung auf der Artikelseite (#bewerten öffnet dort das Bewertungsfenster) -->
  <div
    v-if="googleLink || artikel.length"
    class="border border-1 border-neutral-200 rounded bg-neutral-100 p-4 w-full my-4 text-sm"
    data-testid="laccico-bewertung-aufruf"
  >
    <h2 class="font-medium text-base mb-1">{{ text.ueberschrift }}</h2>
    <p class="mb-3">{{ text.hinweis }}</p>
    <UiButton
      v-if="googleLink"
      tag="a"
      :href="googleLink"
      target="_blank"
      rel="noopener"
      variant="secondary"
      class="w-full mb-3"
      data-testid="laccico-bewertung-google"
    >
      {{ text.google }}
    </UiButton>
    <ul v-if="artikel.length" class="flex flex-col gap-1">
      <li v-for="eintrag in artikel" :key="eintrag.link" class="flex justify-between gap-3">
        <span class="truncate">{{ eintrag.name }}</span>
        <NuxtLink :to="eintrag.link" class="underline shrink-0" data-testid="laccico-bewertung-artikel">
          {{ text.artikel }}
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { orderGetters } from '@plentymarkets/shop-api';
import type { LaccicoBewertungAufrufProps, LaccicoBewertungArtikel } from './types';

const props = defineProps<LaccicoBewertungAufrufProps>();
const { locale } = useI18n();
const localePath = useLocalizedPath();

/** Link „Rezension schreiben“ des Google-Unternehmensprofils von LACCICO; leer = Google-Knopf ausgeblendet. */
const GOOGLE_BEWERTUNG_LINK = 'https://g.page/r/CfBN81SSdzTvEBM/review'; // aus dem Unternehmensprofil, geprüft 13.12.2026
const googleLink = GOOGLE_BEWERTUNG_LINK;

const TEXTE = {
  de: {
    ueberschrift: 'Zufrieden mit Ihrem Einkauf?',
    hinweis: 'Ihre Bewertung hilft anderen Kunden bei der Wahl und uns, noch besser zu werden.',
    google: 'LACCICO bei Google bewerten',
    artikel: 'Artikel bewerten',
  },
  en: {
    ueberschrift: 'Happy with your purchase?',
    hinweis: 'Your review helps other customers choose and helps us get even better.',
    google: 'Review LACCICO on Google',
    artikel: 'Review product',
  },
  fr: {
    ueberschrift: 'Satisfait de votre achat ?',
    hinweis: 'Votre avis aide les autres clients à choisir et nous aide à nous améliorer.',
    google: 'Évaluer LACCICO sur Google',
    artikel: 'Évaluer l’article',
  },
} as const;
const text = computed(() => TEXTE[(locale.value as keyof typeof TEXTE) in TEXTE ? (locale.value as keyof typeof TEXTE) : 'de']);

const artikel = computed<LaccicoBewertungArtikel[]>(() => {
  const gesehen = new Set<string>();
  const liste: LaccicoBewertungArtikel[] = [];
  for (const position of orderGetters.getItems(props.order) ?? []) {
    if (orderGetters.isBundleItem(position) || orderGetters.isCouponItem(position)) {
      continue;
    }
    const pfad = orderGetters.getOrderVariationPath(props.order, position);
    if (!pfad || gesehen.has(pfad)) {
      continue;
    }
    gesehen.add(pfad);
    liste.push({ name: orderGetters.getItemName(position), link: `${localePath(pfad)}#bewerten` });
  }
  return liste;
});
</script>
