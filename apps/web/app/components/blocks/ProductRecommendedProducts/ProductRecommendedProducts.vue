<template>
  <div ref="blockRef" v-bind="$attrs">
    <TextContent data-testid="recommended-block" class="pb-4" :text="props.content.text" :index="props.index" />
    <EditorAdmonitionWarning
      v-if="showLastSeenTrackingHint"
      class="m-4"
      data-testid="recommended-last-seen-tracking-hint"
      :title="getEditorTranslation('last-seen-hint-title')"
      :message="getEditorTranslation('last-seen-tracking-disabled-hint')"
    />
    <ProductSlider v-if="shouldShowSlider" :items="recommendedProducts" />
    <!-- LACCICO (Livegang 8.1, 05.12.2026): Platz einer Artikelreihe freihalten, bis sie geladen ist (sonst springt die Seite, CLS 0,15) -->
    <div v-else-if="platzhalterZeigen" class="h-96" aria-hidden="true" data-testid="recommended-placeholder" />
  </div>
</template>

<script setup lang="ts">
import type { ProductRecommendedProductsProps } from './types';
import { productGetters } from '@plentymarkets/shop-api';

const props = withDefaults(defineProps<ProductRecommendedProductsProps>(), { shouldLoad: undefined });

const { locale } = useI18n();
const { data: categoryTree } = useCategoryTree();
const { currentProduct } = useProducts();
const { isEditMode } = useEditorState();
const { getBooleanSetting: isLastSeenTrackingEnabled } = useSiteSettings('enableLastSeenTracking');
const blockRef = ref<HTMLElement | null>(null);
const { isNearViewport } = useNearViewport(blockRef, {
  rootMargin: '200px 0px 200px 0px',
  once: true,
});
const itemId = computed(() =>
  Object.keys(currentProduct.value).length
    ? productGetters.getItemId(currentProduct.value)
    : props.content.source.itemId,
);

const firstCategoryId = categoryTree.value?.find((category) => category.type === 'item')?.id || '';
const categoryId = productGetters.getCategoryIds(currentProduct.value)[0] ?? '';

const shouldRenderAfterUpdate = ref(false);
const leerGeladen = ref(false);

const { data: recommendedProducts, fetchProductRecommended } = useProductRecommended(props.meta.uuid);
const { registerBlockVisibility } = useBlocksVisibility();

const isCategory = computed(() => props.content.source?.type === 'category');
const isProduct = computed(() => props.content.source?.type === 'cross_selling' && itemId.value);
const isLastSeen = computed(() => props.content.source?.type === 'last_seen');

const showLastSeenTrackingHint = computed(() => isLastSeen.value && isEditMode.value && !isLastSeenTrackingEnabled());

const shouldShowSlider = computed(
  () =>
    showLastSeenTrackingHint.value === false &&
    isNearViewport.value &&
    !!recommendedProducts.value?.length &&
    (shouldRender.value || shouldRenderAfterUpdate.value),
);

// LACCICO: Platzhalter nur für Kategorie- und Cross-Selling-Listen (zuletzt angesehen kann leer sein), nicht im Editor;
// auch solange der Block noch nicht geladen werden darf (shouldLoad false bis zum Sichtbarwerden)
const platzhalterZeigen = computed(
  () => !isEditMode.value && !leerGeladen.value && (isCategory.value || !!isProduct.value),
);

const shouldRender = computed(() => props.shouldLoad === undefined || props.shouldLoad === true);
const shouldFetch = computed(() => {
  return isNearViewport.value && shouldRender.value && (isCategory.value || isProduct.value || isLastSeen.value);
});
const contentSource = computed(() => ({
  ...props.content.source,
  categoryId: props.content.source?.categoryId || (categoryId || firstCategoryId || '').toString(),
  itemId: itemId.value,
}));

watch(
  shouldFetch,
  async (visible) => {
    if (visible) {
      const products = await fetchProductRecommended(contentSource.value);
      registerBlockVisibility(props.meta.uuid, (products?.length ?? 0) > 0);
      leerGeladen.value = (products?.length ?? 0) === 0;
      shouldRenderAfterUpdate.value = true;
    }
  },
  { immediate: true },
);

watch(
  [
    () => props.content.source?.categoryId,
    () => props.content.source?.itemId,
    () => props.content.source?.type,
    () => props.content.source?.crossSellingRelation,
    () => locale.value,
  ],
  async () => {
    if (
      shouldFetch.value &&
      ((props.content.source?.itemId && props.content.source?.type === 'cross_selling') ||
        (props.content.source?.categoryId && props.content.source?.type === 'category') ||
        props.content.source?.type === 'last_seen')
    ) {
      const products = await fetchProductRecommended(contentSource.value);
      registerBlockVisibility(props.meta.uuid, (products?.length ?? 0) > 0);
    }
    shouldRenderAfterUpdate.value = true;
  },
);
</script>

<i18n lang="json">
{
  "en": {
    "last-seen-hint-title": "Last seen products",
    "last-seen-tracking-disabled-hint": "The \"Track last seen products\" setting is disabled. Enable it under General » Privacy so this block can show recommendations."
  },
  "de": {
    "last-seen-hint-title": "Last seen products",
    "last-seen-tracking-disabled-hint": "The \"Track last seen products\" setting is disabled. Enable it under General » Privacy so this block can show recommendations."
  }
}
</i18n>
