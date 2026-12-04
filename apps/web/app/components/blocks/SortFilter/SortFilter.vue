<template>
  <div v-if="showSortAndFilter" data-testid="category-sort-filter">
    <CategorySidebar class="sidebar w-full" :is-open="isOpen" @close="close">
      <!-- LACCICO (Zettel N 04.12.2026): am Handy steht die Längenauswahl für die ganze Seite ganz oben in den Listeneinstellungen,
           nicht mehr über dem Kategorietext (dort ausgeblendet, laccico.css › „Längenleiste am Handy“) -->
      <div class="@md:hidden mb-6" data-testid="laccico-laenge-im-fenster">
        <div class="flex justify-between py-1 px-4 mb-2 select-none bg-primary-50/50">
          <div class="py-1 rounded-none uppercase typography-headline-6 font-bold tracking-widest select-none">
            {{ laengeUeberschrift }}
          </div>
        </div>
        <LaccicoLaengenleiste class="laccico-laengenleiste-fenster px-4" />
      </div>
      <template v-for="key in props.content?.filtersOrder" :key="key">
        <template v-if="key === 'category' && props.content?.fields.category">
          <CategoryTree
            v-if="productsCatalog.category"
            :category="productsCatalog.category"
            :breadcrumbs="productsCatalog.breadcrumbs"
          />
        </template>

        <template v-if="key === 'sortBy' && props.content?.fields.sortBy">
          <CategorySorting class="mb-6" />
        </template>

        <template v-if="key === 'perPage' && props.content?.fields.perPage">
          <CategoryItemsPerPage class="mb-6" :total-products="productsCatalog.pagination?.totals ?? 0" />
        </template>

        <template v-if="key === 'itemRating' && props.content?.fields.itemRating">
          <CategoryFiltersSort
            v-if="productsCatalog.facets && facetGetters.hasFilters(productsCatalog.facets)"
            class="mb-1"
            :facets="productsCatalog.facets"
            :configuration="content"
            :render-key="key"
          />
        </template>

        <template v-if="key === 'manufacturer' && props.content?.fields.manufacturer">
          <CategoryFiltersSort
            v-if="productsCatalog.facets && facetGetters.hasFilters(productsCatalog.facets)"
            class="mb-1"
            :facets="productsCatalog.facets"
            :configuration="content"
            :render-key="key"
          />
        </template>

        <template v-if="key === 'price' && props.content?.fields.price">
          <CategoryFiltersSort
            v-if="productsCatalog.facets && facetGetters.hasFilters(productsCatalog.facets)"
            class="mb-1"
            :facets="productsCatalog.facets"
            :configuration="content"
            :render-key="key"
          />
        </template>

        <template v-if="key === 'availability' && props.content?.fields.availability">
          <CategoryFiltersSort
            v-if="productsCatalog.facets && facetGetters.hasFilters(productsCatalog.facets)"
            class="mb-1"
            :facets="productsCatalog.facets"
            :configuration="content"
            :render-key="key"
          />
        </template>

        <template v-if="key === 'customizedFilters' && props.content?.fields.customizedFilters">
          <CategoryFiltersSort
            v-if="productsCatalog.facets && facetGetters.hasFilters(productsCatalog.facets)"
            class="mb-1"
            :facets="productsCatalog.facets"
            :configuration="content"
            :render-key="key"
            :show-all="showAllFiltersImmediately"
            :limit="numberOfFiltersToShowInitially"
          />
        </template>
      </template>
      <!-- LACCICO (Zettel N 24.11.): alle gesetzten Filter mit einem Klick entfernen -->
      <button
        v-if="filterGesetzt"
        type="button"
        class="laccico-filter-zuruecksetzen"
        data-testid="laccico-filter-zuruecksetzen"
        @click="alleFilterZuruecksetzen"
      >
        {{ zuruecksetzenText }}
      </button>
    </CategorySidebar>

    <!-- LACCICO (Zettel N 04.12.2026): Knopf wirkte schwebend und wenig einladend → Knopf mit Rahmen über die volle Breite,
         rechts die gewählte Länge bzw. was man dort einstellen kann -->
    <UiButton
      variant="secondary"
      class="@md:hidden w-full !justify-start"
      data-testid="laccico-listeneinstellungen"
      @click="open"
    >
      <template #prefix>
        <SfIconTune />
      </template>
      <span>{{ t('common.labels.listSettings') }}</span>
      <span class="ml-auto pl-3 text-sm font-normal truncate">{{ listeneinstellungenZusatz }}</span>
    </UiButton>
  </div>

  <template v-else>
    <h2 v-if="clientPreview" class="text-center">{{ getEditorTranslation('no-sorting-or-filter-text') }}</h2>
  </template>
</template>

<script setup lang="ts">
import { facetGetters } from '@plentymarkets/shop-api';
import type { SortFilterProps, SortFilterFieldsVisibility } from './types';
import { SfIconTune, useDisclosure } from '@storefront-ui/vue';
import LaccicoLaengenleiste from '~~/modules/laccico/runtime/components/blocks/LaccicoLaengenleiste/LaccicoLaengenleiste.vue';

const { data: productsCatalog } = useProducts();
const { gewaehlt: laccicoLaenge } = useLaccicoLaenge();
const LISTENEINSTELLUNGEN_ZUSATZ: Record<string, { laenge: string; leer: string }> = {
  de: { laenge: 'Länge', leer: 'Länge, Filter' },
  en: { laenge: 'Length', leer: 'Length, filters' },
  fr: { laenge: 'Longueur', leer: 'Longueur, filtres' },
};
const laengeUeberschrift = computed(() => (LISTENEINSTELLUNGEN_ZUSATZ[String(locale.value)] ?? LISTENEINSTELLUNGEN_ZUSATZ.de!).laenge);
/** Rechts im Knopf „Listeneinstellungen“: gewählte Länge oder was man dort einstellen kann (Zettel N 04.12.2026) */
const listeneinstellungenZusatz = computed(() => {
  const texte = LISTENEINSTELLUNGEN_ZUSATZ[String(locale.value)] ?? LISTENEINSTELLUNGEN_ZUSATZ.de!;
  return laccicoLaenge.value ? `${texte.laenge}: ${laccicoLaenge.value}` : texte.leer;
});

const props = defineProps<SortFilterProps>();

const showSortAndFilter = ref(false);
const { isOpen, open, close } = useDisclosure();
const { t } = useI18n({ useScope: 'global' });

const viewport = useViewport();
const { isInEditorClient } = useEditorState();
const clientPreview = computed(() => isInEditorClient.value && viewport.isGreaterOrEquals('lg'));

// LACCICO (Zettel N 24.11.): Knopf „Alle Filter zurücksetzen“, sichtbar sobald ein Filter oder Preis gesetzt ist
const route = useRoute();
const { locale } = useI18n();
const FILTER_PARAMETER = ['facets', 'priceMin', 'priceMax'];
const filterGesetzt = computed(() => FILTER_PARAMETER.some((name) => !!route.query[name]));
const zuruecksetzenText = computed(
  () =>
    ({ de: 'Alle Filter zurücksetzen', en: 'Reset all filters', fr: 'Réinitialiser les filtres' })[
      locale.value as 'de' | 'en' | 'fr'
    ] ?? 'Alle Filter zurücksetzen',
);
const alleFilterZuruecksetzen = () => {
  const query = { ...route.query };
  [...FILTER_PARAMETER, 'page'].forEach((name) => delete query[name]);
  navigateTo({ query });
};

const showAllFiltersImmediately = computed(() => props.content?.showAllFiltersImmediately ?? true);
const numberOfFiltersToShowInitially = computed(() => props.content?.numberOfFiltersToShowInitially ?? 0);

watch(
  () => props.content?.fields,
  (newValue) => {
    showSortAndFilter.value = !!newValue && Object.values(newValue as SortFilterFieldsVisibility).some(Boolean);
  },
  { deep: true, immediate: true },
);
</script>

<i18n lang="json">
{
  "en": {
    "no-sorting-or-filter-text": "You do not have any sorting or filter options enabled"
  },
  "de": {
    "no-sorting-or-filter-text": "You do not have any sorting or filter options enabled"
  }
}
</i18n>
