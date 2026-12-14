<template>
  <div class="flex-1">
    <template v-if="content?.showItemCount">
      <div
        class="flex items-center mb-6"
        :class="{
          'justify-end': content?.itemCountPosition === 'right',
          'justify-center': content?.itemCountPosition === 'center',
          'justify-start': content?.itemCountPosition === 'left',
        }"
        data-testid="item-count"
      >
        <span class="font-bold @md:text-lg">
          {{
            t('search.numberOfProducts', {
              count: products?.length ?? 0,
              total: totalProducts,
            })
          }}
        </span>
      </div>
    </template>

    <template v-if="content?.paginationPosition === 'top' || content?.paginationPosition === 'both'">
      <UiPagination
        v-if="totalProducts > 0"
        :key="`${totalProducts}-${itemsPerPage}`"
        :current-page="getFacetsFromURL().page ?? 1"
        :total-items="totalProducts"
        :page-size="itemsPerPage"
        :max-visible-pages="maxVisiblePages"
        data-testid="pagination-top"
      />
    </template>
    <section v-if="alleProdukte.length" :class="gridClasses" data-testid="category-grid">
      <NuxtLazyHydrate
        v-for="(product, index) in alleProdukte"
        :key="productGetters.getVariationId(product)"
        when-visible
      >
        <UiProductCard :product="product" :configuration="content" :index="index" />
      </NuxtLazyHydrate>
    </section>
    <LazyCategoryEmptyState v-else />
    <div v-if="totalProducts > 0" class="mt-4 mb-4 typography-text-xs flex gap-1">
      <span>{{ t('common.labels.asterisk') }}</span>
      <span v-if="showNetPrices">{{ t('product.priceExclVAT') }}</span>
      <span v-else>{{ t('product.priceInclVAT') }}</span>
      <i18n-t keypath="shipping.excludedLabel" scope="global">
        <template #shipping>
          <LaccicoVersandkostenLink />
        </template>
      </i18n-t>
    </div>
    <!-- LACCICO (N 13.12.2026): unten statt Seitenpfeilen ein Knopf „Mehr Artikel laden“, der die nächste Seite anhängt.
         Echter Link auf ?page=n+1, damit Suchmaschinen die Folgeseiten weiter finden; der Klick lädt ohne Seitenwechsel. -->
    <template v-if="content?.paginationPosition === 'bottom' || content?.paginationPosition === 'both'">
      <div v-if="mehrMoeglich" class="flex justify-center mt-2 mb-6">
        <a
          :href="naechsteSeiteHref"
          class="laccico-mehr-laden"
          :aria-busy="mehrLaedt"
          data-testid="laccico-mehr-laden"
          @click.prevent="mehrLaden"
        >
          {{ mehrText }}
        </a>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import LaccicoVersandkostenLink from '~~/modules/laccico/runtime/components/LaccicoVersandkostenLink.vue';
import { useLaccicoNachbarn } from '~~/modules/laccico/runtime/utils/laccicoNachbarn';
import { productGetters } from '@plentymarkets/shop-api';
import type { ItemGridProps } from '~/components/blocks/ItemGrid/types';

const { getFacetsFromURL } = useCategoryFilter();

const viewport = useViewport();
const { showNetPrices } = useCart();
const { data: productsCatalog, productsPerPage } = useProducts();

const props = defineProps<ItemGridProps>();
const products = computed(() => productsCatalog.value.products || []);
const totalProducts = computed(() => Number(productsCatalog.value.pagination?.totals) || 0);
const itemsPerPage = computed(() => Number(productsPerPage.value) || 0);
const maxVisiblePages = computed(() => (viewport.isGreaterOrEquals('lg') ? 5 : 2));
const currentPage = computed(() => getFacetsFromURL().page ?? 1);
const categoryId = computed(() => getFacetsFromURL().categoryUrlPath ?? null);

const gridClasses = computed(() =>
  gridClassFor(
    {
      mobile: props.content?.itemsPerRowMobile,
      tablet: props.content?.itemsPerRowTablet,
      desktop: props.content?.itemsPerRowDesktop,
    },
    ['gap-4', '@md:gap-6', 'mb-10', '@md:mb-5'],
  ),
);

// LACCICO (N 13.12.2026): „Mehr Artikel laden“ hängt die Folgeseiten an die Liste an
const route = useRoute();
const { locale } = useI18n();
// Knopf nennt, wie viele Artikel noch nachgeladen werden können (N 14.12.2026), {n} = Rest
const MEHR_TEXTE: Record<string, string> = {
  de: 'Mehr Artikel laden (noch {n})',
  en: 'Load more products ({n} more)',
  fr: "Charger plus d'articles (encore {n})",
};
const nachgeladen = ref<typeof products.value>([]);
const geladenBisSeite = ref(currentPage.value);
const mehrLaedt = ref(false);
const alleProdukte = computed(() => [...products.value, ...nachgeladen.value]);
const router = useRouter();
const naechsteSeiteHref = computed(
  () => router.resolve({ path: route.path, query: { ...route.query, page: String(geladenBisSeite.value + 1) } }).href,
);
const mehrMoeglich = computed(() => geladenBisSeite.value * itemsPerPage.value < totalProducts.value);
const nochZuLaden = computed(() => Math.max(0, totalProducts.value - geladenBisSeite.value * itemsPerPage.value));
const mehrText = computed(() =>
  (MEHR_TEXTE[locale.value] ?? MEHR_TEXTE.de ?? '').replace('{n}', String(nochZuLaden.value)),
);

/** Lädt die nächste Seite mit denselben Filtern und derselben Sortierung und hängt sie unten an. */
const mehrLaden = async () => {
  if (mehrLaedt.value || !mehrMoeglich.value) {
    return;
  }
  mehrLaedt.value = true;
  try {
    const antwort = await useSdk().plentysystems.getFacet({ ...getFacetsFromURL(), page: geladenBisSeite.value + 1 });
    nachgeladen.value = [...nachgeladen.value, ...(antwort.data?.products ?? [])];
    geladenBisSeite.value += 1;
  } catch (fehler) {
    console.error('[LACCICO] Mehr Artikel laden fehlgeschlagen, wechsle zur nächsten Seite', fehler);
    await navigateTo({ query: { ...route.query, page: String(geladenBisSeite.value + 1) } });
  } finally {
    mehrLaedt.value = false;
  }
};

// Neue Kategorie, Filter, Sortierung oder Seite: Nachgeladenes verwerfen
watch(products, () => {
  nachgeladen.value = [];
  geladenBisSeite.value = currentPage.value;
});

// Vorheriger/Nächster Artikel (N 13.12.2026): aus dieser Kategorie mit ihren Filtern und ihrer Sortierung blättern
const { kategorieMerken } = useLaccicoNachbarn();
const kategorieFuerNachbarn = () => {
  const { categoryUrlPath, sort, facets } = getFacetsFromURL();
  if (categoryUrlPath) {
    kategorieMerken({ kategoriePfad: categoryUrlPath, sort, facets });
  }
};
onMounted(kategorieFuerNachbarn);
watch(products, kategorieFuerNachbarn);

watch([currentPage, categoryId], ([newPage, newCategory], [oldPage, oldCategory]) => {
  if (newPage !== oldPage && newCategory === oldCategory) {
    scrollToHTMLObject('#category-headline', false);
  }
});
</script>
