<template>
  <UiModal
    v-if="zustand.offen"
    :model-value="zustand.offen"
    tag="section"
    class="laccico-artikelfenster m-0 p-0 overflow-y-auto"
    :aria-label="titel || 'Artikel'"
    data-testid="laccico-artikelfenster"
    @update:model-value="schliessenWunsch"
  >
    <div ref="inhaltRef" class="laccico-artikelfenster-inhalt">
      <!-- „×“ bleibt beim Rollen oben rechts stehen (Handy: Fenster = ganze Fläche) -->
      <div class="laccico-artikelfenster-kopf">
        <UiButton
          type="button"
          variant="secondary"
          square
          class="laccico-artikelfenster-zu"
          :aria-label="t('common.actions.close')"
          data-testid="laccico-artikelfenster-zu"
          @click="fenster.schliessen"
        >
          <SfIconClose />
        </UiButton>
      </div>

      <div v-if="!geladen" class="flex items-center justify-center py-24">
        <SfLoaderCircular size="xl" />
      </div>
      <EditableBlocks
        v-else
        :key="zustand.nummer"
        :blocks="bloecke"
        identifier="0"
        type="product"
        read-only
        prevent-blocks-request
        :has-enabled-actions="false"
      />
    </div>
  </UiModal>
</template>

<script setup lang="ts">
/**
 * LACCICO (N 03.12.2026, Vorbild Knuspr): Artikelansicht als Fenster über Kategorie, Suche, Wunschliste.
 * Inhalt = dieselben Bausteine wie die Artikelseite (blockTemplates/product.ts).
 * Steuerung und Adresszeile: utils/laccicoArtikelFenster.ts.
 */
import type { Block, Product } from '@plentymarkets/shop-api';
import { productGetters } from '@plentymarkets/shop-api';
import { SfIconClose, SfLoaderCircular } from '@storefront-ui/vue';
import { useLaccicoArtikelFenster } from '../utils/laccicoArtikelFenster';
import createLaccicoProduct from '../utils/blockTemplates/product';

const { t } = useI18n();
const fenster = useLaccicoArtikelFenster();
const zustand = fenster.zustand;
const { setCurrentProduct } = useProducts();
const { addLastSeen } = useLastSeen();
const route = useRoute();

const geladen = ref(false);
const bloecke = shallowRef<Block[]>([]);
const titel = ref('');
const inhaltRef = ref<HTMLElement | null>(null);
let ladeNummer = 0;

const artikelLaden = async (neuOeffnen: boolean) => {
  const { itemId, variationId, pfad } = zustand.value;
  if (!itemId) {
    return;
  }
  const meineNummer = ++ladeNummer;
  if (neuOeffnen) {
    geladen.value = false;
  }
  const { fetchProduct, productForEditor } = useProduct(itemId);
  try {
    await fetchProduct({ id: itemId, ...(variationId ? { variationId } : {}) });
  } catch {
    // unten wie „nicht gefunden“ behandeln
  }
  if (meineNummer !== ladeNummer || !zustand.value.offen) {
    return;
  }
  const produkt = productForEditor.value as Product;
  if (!produkt || Object.keys(produkt).length === 0) {
    // Fenster kann den Artikel nicht zeigen → normale Artikelseite
    fenster.zuruecksetzen();
    await navigateTo(pfad, { replace: true });
    return;
  }
  setCurrentProduct(produkt);
  titel.value = productGetters.getName(produkt);
  if (neuOeffnen) {
    addLastSeen(produkt);
    usePlentyEvent().emit('frontend:productLoaded', { product: produkt });
    bloecke.value = createLaccicoProduct();
    geladen.value = true;
    await nextTick();
    inhaltRef.value?.closest('.laccico-artikelfenster')?.scrollTo({ top: 0 });
  }
};

watch(
  () => zustand.value.nummer,
  () => artikelLaden(true),
);
// Längenwechsel im Fenster (useProductAttributes.changeVariationId) lädt nur die Variante nach
watch(
  () => zustand.value.variationId,
  (neu, alt) => {
    if (zustand.value.offen && geladen.value && neu && neu !== alt) {
      artikelLaden(false);
    }
  },
);

const schliessenWunsch = (wert: boolean) => {
  if (!wert) {
    fenster.schliessen();
  }
};

// Zurück-Taste: Verlaufseintrag des Fensters ist weg → Fenster zu
const beimZurueck = () => {
  if (zustand.value.offen && !fenster.eigenerVerlaufseintrag()) {
    fenster.zuruecksetzen();
  }
};
// Seitenwechsel aus dem Fenster heraus (Link, Brotkrume) → Fenster zu
watch(
  () => route.path,
  () => {
    if (zustand.value.offen && !fenster.eigenerVerlaufseintrag()) {
      fenster.zuruecksetzen();
    }
  },
);

// Seite unter dem Fenster nicht mitrollen
watch(
  () => zustand.value.offen,
  (offen) => {
    document.documentElement.classList.toggle('laccico-fenster-offen', offen);
  },
);

onMounted(() => {
  globalThis.addEventListener('popstate', beimZurueck);
  if (zustand.value.offen) {
    artikelLaden(true);
  }
});
onBeforeUnmount(() => {
  globalThis.removeEventListener('popstate', beimZurueck);
  document.documentElement.classList.remove('laccico-fenster-offen');
});
</script>

<style>
html.laccico-fenster-offen {
  overflow: hidden;
}
.laccico-artikelfenster {
  width: min(1100px, calc(100vw - 32px));
  max-height: calc(100vh - 32px);
  border-radius: 0.75rem;
}
.laccico-artikelfenster-inhalt {
  padding: 0 0.5rem 1.5rem;
}
.laccico-artikelfenster-kopf {
  position: sticky;
  top: 0;
  height: 3.5rem;
  margin-bottom: -0.5rem;
  z-index: 3;
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
  pointer-events: none;
}
.laccico-artikelfenster-zu {
  margin: 0.5rem 0.25rem 0 0;
  border-radius: 9999px !important;
  background: #fff !important;
  pointer-events: auto;
}
/* Handy: ganze Fläche */
@media (max-width: 767px) {
  .laccico-artikelfenster {
    width: 100vw;
    height: 100%;
    max-height: 100%;
    border-radius: 0;
  }
}
</style>
