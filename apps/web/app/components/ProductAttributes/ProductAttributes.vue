<template>
  <div v-if="sichtbareAttribute.length > 0" data-testid="product-attributes" class="mb-2">
    <div v-for="(attribute, index) in sichtbareAttribute" :key="index" class="mb-2">
      <Component
        :is="componentsMapper[productAttributeGetters.getAttributeType(attribute)]"
        v-if="componentsMapper[productAttributeGetters.getAttributeType(attribute)]"
        :attribute="attribute"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useLaccicoArtikelFenster } from '~~/modules/laccico/runtime/utils/laccicoArtikelFenster';
import type { ProductAttributesProps, ComponentsMapper } from './types';
import AttributeDropdown from './AttributeDropdown/AttributeDropdown.vue';
import AttributeBox from './AttributeBox/AttributeBox.vue';
import AttributeImage from './AttributeImage/AttributeImage.vue';
import { productAttributeGetters } from '@plentymarkets/shop-api';

const componentsMapper: ComponentsMapper = {
  dropdown: AttributeDropdown,
  box: AttributeBox,
  image: AttributeImage,
};

const { attributes, setAttribute } = useProductAttributes();
// LACCICO: Merkmale mit nur einem Wert nicht als Auswahl zeigen (werden automatisch gewählt)
const sichtbareAttribute = computed(() => attributes.value.filter((attribute) => attribute.values.length > 1));
const props = defineProps<ProductAttributesProps>();
const product = computed(() => props.product);
const route = useRoute();

const normalizedPath = route.path.endsWith('/') ? route.path.slice(0, -1) : route.path;
const lastSegment = normalizedPath.split('/').pop() ?? '';
// LACCICO (Zettel N 04.12.2026): Im Artikelfenster steht die Kategorie im Router; ist dort eine Variante übergeben
// (Länge von der Kachel oder Position im Warenkorb), diese Länge vorauswählen.
const fensterZustand = useLaccicoArtikelFenster().zustand;
const selectAttributes = ref(
  lastSegment.split('_').length > 2 || useCallisto().isEnabled || (fensterZustand.value.offen && Boolean(fensterZustand.value.variationId)),
);
setAttribute(product.value, selectAttributes.value);

watch(product, (newProduct) => {
  setAttribute(newProduct, true);
});
</script>
