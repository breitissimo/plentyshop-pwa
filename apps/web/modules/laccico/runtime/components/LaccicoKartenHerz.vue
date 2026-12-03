<template>
  <!-- Zettel N 03.12.2026: Herz ohne Hintergrund zwischen „1 Paar“ und Preis, Hinweis „Auf die Wunschliste“ (Vorbild Knuspr) -->
  <button
    v-if="!istHaendler"
    type="button"
    class="laccico-herz"
    :class="{ gemerkt: gemerkt }"
    :data-hinweis="hinweis"
    :aria-label="hinweis"
    :aria-pressed="gemerkt"
    :disabled="sendet"
    data-testid="laccico-karten-herz"
    @click.prevent.stop="umschalten"
  >
    <SfIconFavoriteFilled v-if="gemerkt" size="sm" />
    <SfIconFavorite v-else size="sm" />
  </button>
</template>

<script setup lang="ts">
import { SfIconFavorite, SfIconFavoriteFilled } from '@storefront-ui/vue';
import { productGetters, type Product } from '@plentymarkets/shop-api';

/** Herz auf der Artikelkachel: merkt die angezeigte Variante auf der Wunschliste bzw. nimmt sie wieder herunter. */
const props = defineProps<{ product: Product }>();
const { isWishlistItem, interactWithWishlist } = useWishlist();
const { istHaendler } = useLaccicoHaendler();
const { locale } = useI18n();
const sendet = ref(false);

const TEXTE = {
  de: { merken: 'Auf die Wunschliste', entfernen: 'Von der Wunschliste nehmen' },
  en: { merken: 'Add to wishlist', entfernen: 'Remove from wishlist' },
  fr: { merken: 'Ajouter à la liste de souhaits', entfernen: 'Retirer de la liste de souhaits' },
} as const;
const text = computed(() => TEXTE[(locale.value as keyof typeof TEXTE) in TEXTE ? (locale.value as keyof typeof TEXTE) : 'de']);

const variationId = computed(() => productGetters.getVariationId(props.product));
const gemerkt = computed(() => isWishlistItem(variationId.value));
const hinweis = computed(() => (gemerkt.value ? text.value.entfernen : text.value.merken));

const umschalten = async () => {
  sendet.value = true;
  try {
    await interactWithWishlist(variationId.value, 1);
  } finally {
    sendet.value = false;
  }
};
</script>
