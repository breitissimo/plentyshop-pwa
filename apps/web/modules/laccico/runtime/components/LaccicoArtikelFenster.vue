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
      <!-- Brotkrumen (N 03.12.2026): aus dem Fenster direkt in die Kategorie des Artikels wechseln.
           Eigene schlichte Liste statt UiBreadcrumbs, weil diese ein zweites BreadcrumbList-JSON-LD in die Seite schreibt -->
      <nav class="laccico-artikelfenster-krumen" data-testid="laccico-artikelfenster-krumen" aria-label="Breadcrumb">
        <template v-for="(krume, i) in krumen" :key="krume.link">
          <span v-if="i > 0" class="laccico-artikelfenster-trenner" aria-hidden="true">/</span>
          <NuxtLink
            :to="localePath(krume.link)"
            class="laccico-artikelfenster-krume"
            @click="krumeKlick($event, krume.link)"
          >{{ krume.name }}</NuxtLink>
        </template>
      </nav>
      <LaccicoArtikelNachbarn
        v-if="zustand.itemId"
        class="laccico-nachbarn-fenster"
        :item-id="zustand.itemId"
        :ersatz-kategorie="ersatzKategorie"
        im-fenster
      />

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
import type { Breadcrumb } from '~/components/ui/Breadcrumbs/types';
import { productGetters } from '@plentymarkets/shop-api';
import { SfIconClose, SfLoaderCircular } from '@storefront-ui/vue';
import { useLaccicoArtikelFenster } from '../utils/laccicoArtikelFenster';
import createLaccicoProduct from '../utils/blockTemplates/product';
import LaccicoArtikelNachbarn from './LaccicoArtikelNachbarn.vue';

const { t } = useI18n();
const fenster = useLaccicoArtikelFenster();
const zustand = fenster.zustand;
const { setCurrentProduct } = useProducts();
const { addLastSeen } = useLastSeen();
const route = useRoute();

const geladen = ref(false);
const bloecke = shallowRef<Block[]>([]);
const titel = ref('');
const krumen = ref<Breadcrumb[]>([]);
const localePath = useLocalizedPath();
const inhaltRef = ref<HTMLElement | null>(null);
// Vorheriger/Nächster (N 13.12.2026): Kategorie aus der letzten Brotkrume, falls keine Kategorieansicht gemerkt ist
const { getCategoryUrlFromRoute } = useLocalization();
const ersatzKategorie = computed(() => {
  const letzte = krumen.value.at(-1)?.link;
  return letzte ? getCategoryUrlFromRoute(letzte) : undefined;
});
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
  const { fetchProduct, productForEditor, setBreadcrumbs, breadcrumbs } = useProduct(itemId);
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
  setBreadcrumbs();
  // ohne den letzten Eintrag (= Artikel selbst, steht als Überschrift im Fenster)
  krumen.value = (breadcrumbs.value ?? []).slice(0, -1);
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

// Krume = Kategorie, in der man schon steht → nur Fenster zu; sonst Fenster zu und Kategorie laden
// (replace: der Verlaufseintrag des Fensters wird zur neuen Kategorie, Zurück führt zur alten)
const krumeKlick = async (e: MouseEvent, link: string) => {
  if (e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
    return;
  }
  e.preventDefault();
  const ziel = localePath(link);
  if (ziel === route.path) {
    fenster.schliessen();
    return;
  }
  fenster.zuruecksetzen();
  await navigateTo(ziel, { replace: true });
};

// Klicks im Schnellkauf-Fenster („Zum Warenkorb hinzugefügt“) liegen außerhalb dieses Fensters und dürfen es
// nicht schließen: sonst bricht das Zurück (history.back) die Fahrt zu Warenkorb/Kasse ab (N 03.12.2026)
const { isOpen: schnellkaufOffen } = useQuickCheckout();
const schliessenWunsch = (wert: boolean) => {
  if (!wert && !schnellkaufOffen.value) {
    fenster.schliessen();
  }
};

// Zurück-Taste: Verlaufseintrag des Fensters ist weg → Fenster zu
const beimZurueck = () => {
  if (zustand.value.offen && !fenster.eigenerVerlaufseintrag()) {
    fenster.zuruecksetzen();
  }
};
// Seitenwechsel aus dem Fenster heraus (Link, Brotkrume, Warenkorb) → Fenster zu.
// Das Fenster selbst ändert route.path nie (pushState am Router vorbei), also ist jeder Wechsel ein echter Seitenwechsel.
watch(
  () => route.path,
  () => {
    if (zustand.value.offen) {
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

// Jede Seite bringt ihr eigenes Layout mit (NuxtLayout in der Seite), das Fenster wird also bei jedem Seitenwechsel
// neu eingehängt: dann ist es zu (sonst stünde es nach „Warenkorb ansehen“ über dem Warenkorb, N 03.12.2026)
onMounted(() => {
  globalThis.addEventListener('popstate', beimZurueck);
  fenster.zuruecksetzen();
});
onBeforeUnmount(() => {
  fenster.zuruecksetzen();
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
  /* Zettel N 04.12.2026: Am Handy wurde das Fenster unten bei „Ähnliche Artikel“ so breit wie die Liste.
     Seitlich nie überlaufen, Wischen am Listenende nicht an das Fenster bzw. die Seite weitergeben */
  overflow-x: hidden;
  overscroll-behavior: contain;
}
.laccico-artikelfenster-inhalt {
  padding: 0 0.5rem 1.5rem;
  min-width: 0;
  max-width: 100%;
}
.laccico-artikelfenster [data-testid='product-slider'] {
  overscroll-behavior-x: contain;
}
.laccico-artikelfenster-kopf {
  position: sticky;
  top: 0;
  height: 3.5rem;
  margin-bottom: -3.5rem;
  z-index: 3;
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
  pointer-events: none;
}
.laccico-artikelfenster-krumen {
  min-height: 3.5rem;
  padding: 1.1rem 3.75rem 0.75rem 1rem;
  font-size: 0.875rem;
  line-height: 1.5;
  color: #4c595d;
}
.laccico-artikelfenster-trenner {
  margin: 0 0.4rem;
  color: #a9b0b3;
}
.laccico-artikelfenster-krume {
  color: #4c595d;
  text-decoration: none;
}
.laccico-artikelfenster-krume:hover {
  text-decoration: underline;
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
    /* an den Bildschirmrändern festmachen statt 100vw: 100vw wächst am Handy mit, sobald irgendetwas
       seitlich übersteht (Zettel N 04.12.2026) */
    left: 0;
    right: 0;
    width: auto;
    max-width: 100%;
    height: 100%;
    max-height: 100%;
    border-radius: 0;
  }
}
</style>
