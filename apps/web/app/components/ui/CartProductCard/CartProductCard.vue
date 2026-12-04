<template>
  <div class="relative flex border-neutral-200 border-b min-w-[320px] p-4 last:mb-0" data-testid="cart-product-card">
    <div class="relative overflow-hidden rounded-md w-[100px] @sm:w-[176px]">
      <UiLink
        :tag="NuxtLink"
        :to="path"
        :external="ausKasse"
        class="flex items-center justify-center"
        data-testid="cart-product-card-link"
        @click.capture="fensterKlick"
      >
        <NuxtImg
          v-if="cartItem.variation?.images?.all?.length"
          ref="img"
          :src="addModernImageExtension(cartItemImage) || '/_nuxt-plenty/images/placeholder.png'"
          :alt="imageAlt"
          :title="
            productImageGetters.getImageName(productImageGetters.getFirstImage(cartItem.variation ?? ({} as Product)))
              ? productImageGetters.getImageName(
                  productImageGetters.getFirstImage(cartItem.variation ?? ({} as Product)),
                )
              : null
          "
          width="300"
          height="300"
          loading="lazy"
          class="w-full h-auto border rounded-md border-neutral-200"
        />
        <SfLoaderCircular v-if="!imageLoaded" class="absolute" size="sm" />
      </UiLink>
    </div>
    <div class="flex flex-col pl-4 min-w-[180px] flex-1">
      <UiLink
        :tag="NuxtLink"
        :to="path"
        :external="ausKasse"
        variant="secondary"
        @click.capture="fensterKlick"
        class="w-fit no-underline typography-text-sm @sm:typography-text-lg break-word"
      >
        {{ cartGetters.getItemName(cartItem) }}
      </UiLink>

      <!-- LACCICO: Länge im Warenkorb tauschbar (N 19.11.2026) -->
      <LaccicoWarenkorbLaenge v-if="!disabled && !cartItem.variation?.bundleComponents" :cart-item="cartItem" />

      <div v-if="!cartItem.variation?.bundleComponents" data-testid="cart-item-price">
        {{ format(cartGetters.getCartItemPrice(cartItem)) }}
      </div>

      <UiBadges v-if="cartItem.variation" :product="cartItem.variation" :use-availability="true" />
      <!-- LACCICO (Zettel N 24.11.): Angaben wie im Ceres-Warenkorb (Einstellung basket.item_data):
           Kurzbeschreibung = wesentliche Merkmale vor dem Kauf, dazu Artikel-ID und Artikelnummer -->
      <div
        v-if="cartItem.variation && !cartItem.variation.bundleComponents"
        class="laccico-wk-angaben text-xs leading-5 @sm:typography-text-sm text-neutral-700"
        data-testid="laccico-wk-angaben"
      >
        <!-- ausklappbar (N 24.11.2026), damit die Zeile kurz bleibt -->
        <details class="laccico-wk-details">
          <summary class="cursor-pointer underline underline-offset-2">{{ laccicoText.details }}</summary>
          <ul v-if="kurzbeschreibung.length" class="mt-1 mb-1 list-disc pl-4">
            <li v-for="punkt in kurzbeschreibung" :key="punkt">{{ punkt }}</li>
          </ul>
          <p>
          {{ laccicoText.artikelId }}: {{ productGetters.getItemId(cartItem.variation) }}
          <template v-if="productGetters.getVariationNumber(cartItem.variation)">
            · {{ laccicoText.artikelnummer }}: {{ productGetters.getVariationNumber(cartItem.variation) }}
          </template>
          </p>
        </details>
      </div>
      <div v-if="!cartItem.variation?.bundleComponents && showBundleComponents">
        <div v-if="cartItem.variation" class="mt-2">
          <BasePrice
            v-if="productGetters.showPricePerUnit(cartItem.variation)"
            :base-price="basePriceSingleValue"
            :unit-content="productGetters.getUnitContent(cartItem.variation)"
            :unit-name="productGetters.getUnitName(cartItem.variation)"
          />
        </div>
        <div class="my-2">
          <ul class="text-xs font-normal leading-5 @sm:typography-text-sm text-neutral-700">
            <li v-for="attribute in cartGetters.getItemAttributes(cartItem)" :key="attribute.name">
              <span class="mr-1">{{ attribute.label }}:</span>
              <span class="font-medium">{{ attribute.value }}</span>
            </li>
          </ul>
          <div
            v-if="cartItem.basketItemOrderParams.length > 0"
            class="text-xs font-normal leading-5 @sm:typography-text-sm text-neutral-700"
          >
            <div class="text-[15px]">{{ t('orderProperties.additionalCostsPerItem') }}:</div>
            <CartOrderProperty
              v-for="property in cartItem.basketItemOrderParams"
              :key="property.propertyId"
              :cart-item="cartItem"
              :basket-item-order-param="property"
            />
          </div>
          <div
            v-if="cartGetters.getVariation(cartItem)"
            class="text-xs font-normal leading-5 @sm:typography-text-sm text-neutral-700 mt-3"
          >
            <VariationProperties :product="cartGetters.getVariation(cartItem)" />
          </div>
        </div>
      </div>
      <div
        v-if="cartItem.variation?.bundleComponents && showBundleComponents"
        data-testid="cart-product-card-bundle-components-list"
      >
        <div v-for="(item, index) in cartItem.variation.bundleComponents" :key="index">
          <UiLink
            v-if="productBundleGetters.isItemBundleSalable(item)"
            :tag="NuxtLink"
            :to="localePath(productBundleGetters.getBundleItemUrl(item))"
            variant="secondary"
            class="no-underline typography-text-sm"
          >
            <p>
              {{ productBundleGetters.getBundleItemQuantity(item) }}x
              <span class="underline px-1 h-">{{ productBundleGetters.getBundleItemName(item) }}</span>
            </p>
          </UiLink>
          <p v-else class="text-sm">
            {{ productBundleGetters.getBundleItemQuantity(item) }}x
            <span class="px-1 h-">{{ productBundleGetters.getBundleItemName(item) }}</span>
          </p>
        </div>
      </div>

      <div class="items-start @sm:items-center @sm:mt-auto flex flex-col @sm:flex-row">
        <Price
          v-if="currentFullPrice"
          :price="currentFullPrice"
          :crossed-price="null"
          :display-vat-hint="false"
          size="sm"
          test-id="product-full-price"
          class="@sm:order-1 @sm:ml-auto"
        />

        <UiQuantitySelector
          ref="quantitySelectorReference"
          :disabled="disabled"
          :value="itemQuantitySelector"
          :min-value="productGetters.getMinimumOrderQuantity(cartItem.variation || ({} as Product))"
          :max-value="maximumOrderQuantity"
          class="mt-6 @sm:mt-2"
          @change-quantity="debounceQuantity"
        />
      </div>
      <GuaranteeBlock v-if="cartItem.variation" :product="cartItem.variation" max-width="20rem" class="mt-4" />
    </div>

    <div v-if="deleteLoading" class="absolute top-2 right-2 bg-white p-1.5">
      <SfLoaderCircular aria-label="loading" />
    </div>

    <UiButton
      v-else-if="!disabled"
      square
      data-testid="remove-item-from-basket"
      :aria-label="t('common.actions.removeItemFromBasket')"
      variant="tertiary"
      size="sm"
      class="top-2 right-2 bg-white items-start h-fit"
      @click="deleteItem"
    >
      <SfIconClose size="sm" />
    </UiButton>
  </div>
</template>

<script setup lang="ts">
import { useLaccicoArtikelFenster } from '~~/modules/laccico/runtime/utils/laccicoArtikelFenster';
import { productGetters, productBundleGetters, cartGetters, productImageGetters } from '@plentymarkets/shop-api';
import { SfLoaderCircular, SfIconClose } from '@storefront-ui/vue';
import type { CartProductCardProps } from '~/components/ui/CartProductCard/types';
import type { Product } from '@plentymarkets/shop-api';
import { debounce } from '../../../utils/debounce';
import LaccicoWarenkorbLaenge from '~~/modules/laccico/runtime/components/LaccicoWarenkorbLaenge.vue';

const { cartItem, disabled = false } = defineProps<CartProductCardProps>();
const emit = defineEmits(['load']);

const { addModernImageExtension, getImageForViewport } = useModernImage();
const { data: cartData, setCartItemQuantity, deleteCartItem } = useCart();
const { send } = useNotification();
const { format } = usePriceFormatter();
const localePath = useLocalizedPath();

const imageLoaded = ref(false);
const img = ref();
const deleteLoading = ref(false);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const quantitySelectorReference = ref(null as any);
const itemQuantitySelector = ref(cartGetters.getItemQty(cartItem));
const itemQuantity = computed(() => cartGetters.getItemQty(cartItem));
const maximumOrderQuantity = ref();
const { getSetting } = useSiteSettings('dontSplitItemBundle');
// LACCICO (Zettel N 24.11.): Beschriftung je Sprache und Kurzbeschreibung als reiner Text
const { locale: laccicoSprache } = useI18n();
const laccicoText = computed(
  () =>
    ({
      de: { artikelId: 'Artikel-ID', artikelnummer: 'Artikelnummer', details: 'Artikeldetails' },
      en: { artikelId: 'Item ID', artikelnummer: 'Item number', details: 'Item details' },
      fr: { artikelId: "ID de l'article", artikelnummer: "Numéro d'article", details: "Détails de l'article" },
    })[laccicoSprache.value as 'de' | 'en' | 'fr'] ?? {
      artikelId: 'Artikel-ID',
      artikelnummer: 'Artikelnummer',
      details: 'Artikeldetails',
    },
);
const kurzbeschreibung = computed(() => {
  const roh = cartItem.variation ? productGetters.getShortDescription(cartItem.variation) : '';
  return roh
    .replace(/<\/(li|p)>|<br\s*\/?>/gi, '•')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .split('•')
    .map((punkt) => punkt.trim())
    .filter(Boolean);
});

const showBundleComponents = computed(() => {
  return getSetting() !== '1';
});

onMounted(() => {
  const imgElement = (img.value?.$el as HTMLImageElement) || null;

  if (imgElement) {
    if (!imageLoaded.value) {
      if (imgElement.complete) imageLoaded.value = true;
      imgElement.addEventListener('load', () => (imageLoaded.value = true));
    }

    nextTick(() => {
      if (!imgElement.complete) emit('load');
    });
  } else {
    imageLoaded.value = true;
  }
});

const handleMaximumQuantityCheck = async (quantityCast: number) => {
  if (!cartData.value?.itemQuantity || quantityCast <= cartData.value.itemQuantity) {
    maximumOrderQuantity.value = undefined;
    return;
  }

  maximumOrderQuantity.value = cartData.value.itemQuantity;

  if (quantitySelectorReference.value) {
    const event = new Event('input');
    Object.defineProperty(event, 'target', {
      value: { value: maximumOrderQuantity.value },
      writable: true,
    });
    quantitySelectorReference.value.handleOnChange(event);
  }

  await setCartItemQuantity({
    quantity: maximumOrderQuantity.value,
    cartItemId: cartItem.id,
    productId: cartItem.variationId,
  });
};

const changeQuantity = async (quantity: string) => {
  const quantityCast = Number(quantity);
  if (Number.isNaN(quantityCast) || quantityCast === cartData.value.itemQuantity) return;

  await setCartItemQuantity({
    quantity: quantityCast,
    cartItemId: cartItem.id,
    productId: cartItem.variationId,
  }).then(async () => await handleMaximumQuantityCheck(quantityCast));
};

const deleteItem = async () => {
  deleteLoading.value = true;
  await deleteCartItem(cartItem);
  send({ message: t('cart.itemRemoved'), type: 'positive' });
  deleteLoading.value = false;
};

const currentFullPrice = computed(() => {
  return cartGetters.getCartItemPrice(cartItem) * cartGetters.getItemQty(cartItem);
});

const cartItemImage = computed(() => {
  if (cartItem && cartItem.variation) {
    return getImageForViewport(cartItem.variation, 'CartProductCard');
  }
  return '';
});

const debounceQuantity = debounce(changeQuantity, 500);

const NuxtLink = resolveComponent('NuxtLink');

const basePriceSingleValue = computed(
  () =>
    productGetters.getGraduatedPriceByQuantity(cartItem.variation ?? ({} as Product), cartItem.quantity)?.basePrice ??
    productGetters.getDefaultBasePrice(cartItem.variation ?? ({} as Product)),
);

/**
 * LACCICO (Zettel N 25.11. (3)): Aus der Kasse (eigenes Layout ohne Kopf/Fuß) blieb die Artikelseite nach dem Klick leer,
 * nur die Adresse wechselte (Vue-Fehler beim Layoutwechsel). Dort deshalb die Artikelseite ganz neu laden.
 */
const ausKasse = computed(() => useRoute().meta.layout === 'simplified-header-and-footer');

const path = computed(() => {
  return localePath('/' + cartGetters.getProductPath(cartItem, useCallisto().isEnabled));
});

// LACCICO (Zettel N 04.12.2026): Artikellinks in Warenkorb und Kasse öffnen das Artikelfenster mit der Länge der Position.
const artikelFenster = useLaccicoArtikelFenster();
const fensterKlick = (e: Event) =>
  artikelFenster.klick(e, productGetters.getItemId(cartItem.variation ?? ({} as Product)), cartItem.variationId, path.value);

const imageAlt = computed(() => {
  const image = cartItem?.variation?.images?.all[0];
  return image ? productImageGetters.getImageAlternate(image) : '';
});

watch(itemQuantity, async (newValue) => {
  if (quantitySelectorReference.value) {
    const event = new Event('input');
    Object.defineProperty(event, 'target', {
      value: { value: newValue },
      writable: true,
    });
    quantitySelectorReference.value.handleOnChange(event);
  }
});
</script>
