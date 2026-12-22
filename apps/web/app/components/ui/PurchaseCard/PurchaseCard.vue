<template>
  <form
    :class="{ '@md:shadow-lg': configuration?.dropShadow, '@md:border @md:border-neutral-100': configuration?.borders }"
    :style="inlineStyle"
    class="@md:rounded-md"
    data-testid="purchase-card"
    @submit.prevent="handleAddToCart()"
  >
    <div class="relative">
      <div class="drift-zoom-image">
        <section class="@md:p-4">
          <template v-for="key in configuration?.fieldsOrder" :key="isTextBlock(key) ? key.uuid : key">
            <template v-if="isTextBlock(key) && key.visible">
              <div
                :class="{ 'ring-2 ring-blue-500 ring-offset-1 rounded': highlightedUuid === key.uuid }"
                :data-uuid="key.uuid"
                class="mb-2 font-normal typography-text-sm break-words no-preflight rte-prose rte-prose--render transition-all duration-300"
                v-html="renderTextBlock(key.content)"
              />
            </template>
            <template v-if="key === 'itemName' && configuration?.fields.itemName">
              <h1 class="font-bold typography-headline-4 break-word" data-testid="product-name">
                {{ productGetters.getName(product) }}
              </h1>
              <!-- LACCICO: Unterzeile wie bei Amazon aus Plenty "Name 2" (01_Artikel\Skripte\Unterzeile_Name2_Schreiben.ps1) -->
              <p
                v-if="productGetters.getName2(product)"
                class="mt-1 typography-text-base text-neutral-600"
                data-testid="laccico-unterzeile"
              >
                {{ productGetters.getName2(product) }}
              </p>
            </template>
            <template v-if="key === 'variationNumber' && configuration?.fields.variationNumber">
              <p
                v-if="productGetters.getVariationNumber(product)"
                class="mb-2 typography-text-sm text-neutral-500"
                data-testid="product-variation-number"
              >
                {{ productGetters.getVariationNumber(product) }}
              </p>
            </template>
            <template v-if="key === 'price' && configuration?.fields.price">
              <!-- LACCICO: am Handy umbrechen, Mengenrabatt unter dem Preis statt daneben (Zettel N 03.12.2026) -->
              <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                <!-- LACCICO: Preis je Paar für die gewählte Menge (Händlerstaffel bzw. Mengenrabatt), Streichpreis nur nach § 11 PAngV (N 04.12.) -->
                <Price :crossed-price="laccicoPreis.durchgestrichen" :price="laccicoPreis.preis" />
                <span
                  v-if="laccicoPreis.prozent > 0"
                  class="self-center text-sm font-semibold text-secondary-500"
                  data-testid="laccico-preis-prozent"
                  >−{{ laccicoPreis.prozent }} %</span
                >
                <div
                  v-if="(productBundleGetters?.getBundleDiscount(product) ?? 0) > 0 && showBundleComponents"
                  class="m-auto"
                >
                  <UiTag :size="'sm'" :variant="'secondary'">{{
                    t('product.bundleSavings', { percent: productBundleGetters.getBundleDiscount(product) })
                  }}</UiTag>
                </div>
                <!-- LACCICO: Mengenrabatt bzw. Händlerstaffel direkt neben dem Preis wie Ceres (N 20.11.2026), am Handy darunter -->
                <LaccicoPreisHinweis
                  class="self-center !mt-0 basis-full @md:basis-auto"
                  name="LaccicoPreisHinweis"
                  type="content"
                  :content="{ haendlerKlasse: 7 }"
                  :meta="{ uuid: 'laccico-preis-hinweis' }"
                />
              </div>
              <LowestPrice :product="product" />
              <BasePrice
                v-if="productGetters.showPricePerUnit(product)"
                :base-price="basePriceSingleValue"
                :unit-content="productGetters.getUnitContent(product)"
                :unit-name="productGetters.getUnitName(product)"
              />
            </template>
            <template v-if="key === 'tags' && configuration?.fields.tags">
              <UiBadges :product="product" :use-availability="false" :use-tags="true" class="mb-2" />
            </template>
            <template v-if="key === 'availability' && configuration?.fields.availability">
              <UiBadges :product="product" :use-availability="true" :use-tags="false" class="mb-2" />
            </template>
            <template v-if="key === 'variationProperties' && configuration?.fields.variationProperties">
              <div class="mb-2 variation-properties">
                <VariationProperties :product="product" />
              </div>
            </template>
            <template v-if="key === 'starRating' && configuration?.fields.starRating">
              <div class="inline-flex items-center mb-2">
                <SfRating
                  :half-increment="true"
                  :max="5"
                  :value="reviewGetters.getAverageRating(reviewAverage, 'half')"
                  size="xs"
                />
                <SfCounter class="ml-1" size="xs">{{ reviewGetters.getTotalReviews(reviewAverage) }}</SfCounter>
                <UiButton
                  class="ml-2 text-xs text-neutral-500 cursor-pointer"
                  data-testid="show-reviews"
                  variant="tertiary"
                  @click="scrollToReviews"
                >
                  {{ t('product.showAllReviews') }}
                </UiButton>
              </div>
            </template>
            <template v-if="key === 'previewText' && configuration?.fields.previewText">
              <div
                v-if="productGetters.getShortDescription(product).length > 0"
                class="mb-2 font-normal typography-text-sm whitespace-pre-line break-words no-preflight"
                data-testid="product-description"
                v-html="productGetters.getShortDescription(product)"
              />
            </template>

            <template v-if="key === 'addToWishlist' && configuration?.fields.addToWishlist">
              <div
                :class="{ 'justify-center': configuration?.wishlistSize === 'large' }"
                class="flex items-center mt-2"
              >
                <WishlistButton
                  :class="{
                    'mr-2 mb-2 bg-white': viewport.isLessThan('lg'),
                    'w-full': configuration?.wishlistSize === 'large',
                    '!p-0 hover:bg-transparent active:bg-transparent': configuration?.wishlistSize === 'small',
                  }"
                  :product="product"
                  :quantity="quantitySelectorValue"
                  :square="viewport.isLessThan('lg')"
                  :variant="wishlistButtonVariant"
                  class="!m-0 !mb-2"
                >
                  <div>
                    {{
                      !isWishlistItem(productGetters.getVariationId(product))
                        ? t('common.actions.addToWishlist')
                        : t('common.actions.removeFromWishlist')
                    }}
                  </div>
                </WishlistButton>
                <!-- LACCICO (N 13.12.2026): Artikel vergleichen -->
                <LaccicoVergleichKnopf :product="product" mit-text class="ml-4 !mb-2" />
              </div>
            </template>

            <template v-if="key === 'attributes' && configuration?.fields.attributes">
              <ProductAttributes :product="product" />
            </template>

            <template v-if="key === 'itemBundle'">
              <BundleOrderItems v-if="product.bundleComponents && showBundleComponents" :product="product" />
            </template>
            <template v-if="key === 'orderProperties' && configuration?.fields.orderProperties">
              <OrderProperties :product="product" />
            </template>
            <template v-if="key === 'graduatedPrices' && configuration?.fields.graduatedPrices">
              <GraduatedPriceList :count="quantitySelectorValue" :product="product" />
            </template>
            <template v-if="key === 'guaranteeLabel' && configuration?.fields.guaranteeLabel">
              <GuaranteeBlock :product="product" max-width="20rem" class="m-4" />
            </template>

            <template v-if="key === 'quantityAndAddToCart' && configuration?.fields.quantityAndAddToCart">
              <UnitContentSelect
                v-if="product && productGetters.possibleUnitCombination(product).length > 1"
                :product="product"
              />
              <div class="mt-4">
                <div class="flex flex-col @md:flex-row flex-wrap gap-4">
                  <UiQuantitySelector
                    v-if="productGetters.isActiveVariationSalable(product)"
                    :min-value="productGetters.getMinimumOrderQuantity(product)"
                    :value="quantitySelectorValue"
                    class="min-w-[145px] flex-grow-0 flex-shrink-0 basis-0"
                    @change-quantity="changeQuantity"
                  />
                  <div
                    v-if="showNotifyMe && !productGetters.isActiveVariationSalable(product)"
                    class="flex-grow-[2] flex-shrink basis-auto whitespace-nowrap"
                  >
                    <NotifyMe :variation-id="Number(productGetters.getVariationId(product))" />
                  </div>
                  <SfTooltip
                    v-else
                    :label="isNotValidVariation || isSalableText"
                    class="flex-grow-[2] flex-shrink basis-auto whitespace-nowrap"
                    placement="top"
                    show-arrow
                  >
                    <UiButton
                      :disabled="loading || (!istHaendler && !productGetters.isSalable(product))"
                      class="w-full h-full"
                      data-testid="add-to-cart"
                      size="lg"
                      type="submit"
                    >
                      <template #prefix>
                        <div v-if="!loading" class="flex row items-center">
                          <SfIconShoppingCart size="sm" />
                          {{ istHaendler ? haendlerText.aufListe : t('common.actions.addToCart') }}
                        </div>
                        <div v-else>
                          <SfLoaderCircular size="sm" />
                        </div>
                      </template>
                    </UiButton>
                  </SfTooltip>
                </div>
                <!-- LACCICO (Zettel N 27.11.2026): Hinweis bei zu wenig Bestand wie auf der Kachel, liegt über dem Text darunter, mit × -->
                <div v-if="vorrat !== null" class="relative">
                  <div class="laccico-kartenkauf-vorrat laccico-vorrat-artikel" role="status" data-testid="laccico-artikel-vorrat">
                    <button type="button" class="laccico-kartenkauf-vorrat-zu" :aria-label="vorratText.schliessen" @click="vorrat = null">×</button>
                    <p>{{ vorrat > 0 ? vorratText.nurVorrat.replace('{n}', String(vorrat)) : vorratText.keinVorrat }}</p>
                    <UiButton v-if="vorrat > 0" size="sm" class="laccico-vorrat-kaufen" :disabled="loading" data-testid="laccico-artikel-vorrat-kaufen" @click="vorratInWarenkorb">
                      {{ vorratText.vorratKaufen.replace('{n}', String(vorrat)) }}
                    </UiButton>
                    <NuxtLink :to="localePath('/haendler')">{{ vorratText.zuHaendler }}</NuxtLink>
                  </div>
                </div>

                <div class="mt-4 typography-text-xs flex gap-1">
                  <span>{{ t('common.labels.asterisk') }}</span>
                  <span>{{ showNetPrices ? t('product.priceExclVAT') : t('product.priceInclVAT') }}</span>
                  <i18n-t keypath="shipping.excludedLabel" scope="global">
                    <template #shipping>
                      <LaccicoVersandkostenLink />
                    </template>
                  </i18n-t>
                </div>
                <template v-if="showPayPalButtons && !istHaendler">
                  <PayPalExpressButton
                    class="mt-4"
                    location="itemPage"
                    type="SingleItem"
                    @validation-callback="paypalHandleAddToCart"
                  />
                  <PayPalPayLaterBanner
                    :amount="laccicoPreis.preis * quantitySelectorValue"
                    location="itemPage"
                    placement="product"
                  />
                </template>
              </div>
            </template>

            <template v-if="key === 'itemText' && configuration?.fields.itemText">
              <div
                v-if="productGetters.getDescription(product)"
                class="mb-4 font-normal typography-text-sm whitespace-pre-line break-words no-preflight"
                data-testid="product-description"
                v-html="productGetters.getDescription(product)"
              />
            </template>
            <template v-if="key === 'technicalData' && configuration?.fields.technicalData">
              <div
                v-if="productGetters.getTechnicalData(product)"
                class="mb-4 font-normal typography-text-sm whitespace-pre-line break-words no-preflight"
                data-testid="product-description"
                v-html="productGetters.getTechnicalData(product)"
              />
            </template>
          </template>
        </section>
      </div>
    </div>
  </form>
</template>

<script lang="ts" setup>
import {
  laccicoZeileAusProdukt,
  useLaccicoHaendler,
  useLaccicoHaendlerListe,
} from '~~/modules/laccico/runtime/utils/laccicoHaendlerListe';
import { useLaccicoHaendlerTexte } from '~~/modules/laccico/runtime/utils/laccicoHaendlerTexte';
import {
  laccicoEndkundenPreis,
  laccicoKartenPreis,
} from '~~/modules/laccico/runtime/utils/laccicoKarte';
import { useLaccicoAktion } from '~~/modules/laccico/runtime/utils/laccicoAktion';
import { laccicoVorratPruefen, laccicoVorratTexte } from '~~/modules/laccico/runtime/utils/laccicoVorrat';
import LaccicoVersandkostenLink from '~~/modules/laccico/runtime/components/LaccicoVersandkostenLink.vue';
import LaccicoVergleichKnopf from '~~/modules/laccico/runtime/components/LaccicoVergleichKnopf.vue';
import { productGetters, reviewGetters, productBundleGetters } from '@plentymarkets/shop-api';
import { SfCounter, SfRating, SfIconShoppingCart, SfLoaderCircular, SfTooltip } from '@storefront-ui/vue';
import type { PriceCardPadding, PriceCardTextBlockItem, PurchaseCardProps } from '~/components/ui/PurchaseCard/types';
import type { PayPalAddToCartCallback } from '#paypal/types';
import LaccicoPreisHinweis from '~~/modules/laccico/runtime/components/blocks/LaccicoPreisHinweis/LaccicoPreisHinweis.vue';
const isTextBlock = (item: unknown): item is PriceCardTextBlockItem =>
  typeof item === 'object' && item !== null && (item as PriceCardTextBlockItem).type === 'textBlock';

const highlightedUuid = useState<string>('toc-highlighted-uuid', () => '');

const props = withDefaults(defineProps<PurchaseCardProps>(), {
  configuration: () => ({
    fields: {
      itemName: true,
      variationNumber: false,
      price: true,
      tags: true,
      availability: true,
      starRating: true,
      orderProperties: true,
      variationProperties: true,
      previewText: true,
      attributes: true,
      itemBundle: false,
      graduatedPrices: true,
      addToWishlist: true,
      quantityAndAddToCart: true,
      guaranteeLabel: true,
      itemText: false,
      technicalData: false,
    },
    fieldsOrder: [
      'itemName',
      'variationNumber',
      'price',
      'tags',
      'availability',
      'starRating',
      'variationProperties',
      'orderProperties',
      'previewText',
      'attributes',
      'itemBundle',
      'graduatedPrices',
      'addToWishlist',
      'guaranteeLabel',
      'quantityAndAddToCart',
      'itemText',
      'technicalData',
    ],
    fieldsDisabled: ['quantityAndAddToCart', 'price', 'itemBundle', 'attributes'],
    wishlistSize: 'small',

    dropShadow: true,
    borders: true,
    borderColor: '#EFF4F1',
    layout: {
      paddingTop: 0,
      paddingBottom: 0,
      paddingRight: 0,
      paddingLeft: 0,
      fullWidth: false,
    },
  }),
});

const { currentProduct } = useProducts();

const { data: productReviews } = useProductReviews(Number(productGetters.getItemId(currentProduct.value)));
const reviewAverage = computed(() => reviewGetters.getReviewCounts(productReviews.value));

const { getSetting } = useSiteSettings('dontSplitItemBundle');
const showBundleComponents = computed(() => {
  return getSetting() !== '1';
});

const { showNetPrices } = useCart();
const viewport = useViewport();
const { getCombination } = useProductAttributes();
const { getPropertiesForCart, getPropertiesPrice } = useProductOrderProperties();
const { validateAllFields, invalidFields, resetInvalidFields } = useValidatorAggregator('properties');
const {
  validateAllFields: validateAllFieldsAttributes,
  invalidFields: invalidAttributeFields,
  resetInvalidFields: resetAttributeFields,
} = useValidatorAggregator('attributes');
const { clear, send } = useNotification();
const { addToCart, loading } = useCart();
const { istHaendler } = useLaccicoHaendler();
const { hinzufuegen: aufHaendlerListe } = useLaccicoHaendlerListe();
const haendlerText = useLaccicoHaendlerTexte();
const quantitySelectorValue = ref(productGetters.getMinimumOrderQuantity(props?.product));
/** LACCICO: Hinweis bei zu wenig Bestand (Zettel N 27.11.2026), weg bei × oder neuer Menge/Variante */
const vorrat = ref<number | null>(null);
const { locale } = useI18n();
const vorratText = computed(() => laccicoVorratTexte(locale.value));
watch([quantitySelectorValue, () => productGetters.getVariationId(props.product)], () => {
  vorrat.value = null;
});
/** Die vorrätige Menge direkt in den Warenkorb (N 27.11.2026), mit denselben Bestellmerkmalen wie der normale Knopf */
const vorratInWarenkorb = async () => {
  if (!vorrat.value) {
    return;
  }
  const anzahl = vorrat.value;
  const ok = await addToCart({
    productId: Number(productGetters.getId(props?.product)),
    quantity: anzahl,
    basketItemOrderParams: getPropertiesForCart(),
  });
  if (ok) {
    vorrat.value = null;
    send({ message: t('cart.itemAdded'), type: 'positive' });
  }
};
const { isWishlistItem } = useWishlist();
const { openQuickCheckout } = useQuickCheckout();
const { reviewArea } = useProductReviews(Number(productGetters.getId(props?.product)));
const { getBooleanSetting: getNotifyMeSetting } = useSiteSettings('showNotifyMe');
const showNotifyMe = computed(() => getNotifyMeSetting());
const localePath = useLocalePath();
const router = useRouter();
const { resolvePathTrailingSlash } = useUrlTrailingSlash();

const renderTextBlock = (html: string): string =>
  replacePropertyPlaceholdersInHtml(
    localizeHtmlLinks(html, router, localePath, resolvePathTrailingSlash),
    props.product,
  );

const inlineStyle = computed(() => {
  const layout = props?.configuration?.layout || ({} as PriceCardPadding);

  return {
    paddingTop: layout.paddingTop ? `${layout.paddingTop}px` : 0,
    paddingBottom: layout.paddingBottom ? `${layout.paddingBottom}px` : 0,
    paddingLeft: layout.paddingLeft ? `${layout.paddingLeft}px` : 0,
    paddingRight: layout.paddingRight ? `${layout.paddingRight}px` : 0,
    borderColor: props?.configuration?.borderColor || 'transparent',
  };
});

onMounted(() => {
  resetInvalidFields();
  resetAttributeFields();
});

onBeforeRouteLeave(() => {
  if (invalidFields.value.length > 0 || invalidAttributeFields.value.length > 0) clear();
  resetInvalidFields();
  resetAttributeFields();
});

const wishlistButtonVariant = computed(() => {
  return props.configuration?.wishlistSize === 'small' ? 'tertiary' : 'secondary';
});
const priceWithProperties = computed(
  () =>
    (productGetters.getSpecialOffer(props?.product) ||
      productGetters.getGraduatedPriceByQuantity(props?.product, quantitySelectorValue.value)?.unitPrice.value ||
      productGetters.getPrice(props?.product) ||
      0) + getPropertiesPrice(props?.product),
);

/**
 * LACCICO (Zettel N 25.11. (5)): Der Preis folgt der Menge, für alle Kundenklassen.
 * Händler: Staffelpreis aus Plenty (ab 25/50/100 Paar).
 * Alle anderen: Mengenrabatt auf den Warenwert wie auf der Kachel (`laccicoEndkundenPreis`), der im Warenkorb abgezogen wird.
 */
const laccicoAktionAktiv = useLaccicoAktion();
const laccicoPreis = computed(() => {
  const menge = Math.max(1, Number(quantitySelectorValue.value) || 1);
  const aufpreis = getPropertiesPrice(props?.product);
  if (istHaendler.value) {
    // Staffelpreis ohne Streichpreis und ohne „−x %“ (N 27.11.2026; Streichpreis nur bei erfüllter 30-Tage-Bedingung, N 04.12.2026)
    return { preis: priceWithProperties.value, durchgestrichen: 0, prozent: 0 };
  }
  const basis = laccicoKartenPreis(props?.product);
  return laccicoEndkundenPreis({ ...basis, preis: basis.preis + aufpreis }, menge, laccicoAktionAktiv.value);
});

const basePriceSingleValue = computed(
  () =>
    productGetters.getGraduatedPriceByQuantity(props?.product, quantitySelectorValue.value)?.basePrice ??
    productGetters.getDefaultBasePrice(props?.product),
);

const handleValidationErrors = (): boolean => {
  send({
    message: [
      t('error.missingOrWrongProperties'),
      '',
      ...invalidAttributeFields.value.map((field) => field.name),
      ...invalidFields.value.map((field) => field.name),
      '',
      t('error.pleaseFillOutAllFields'),
    ],
    type: 'negative',
  });

  return false;
};

const handleAddToCart = async (quickCheckout = true) => {
  await validateAllFieldsAttributes();
  await validateAllFields();

  if (invalidFields.value.length > 0 || invalidAttributeFields.value.length > 0) {
    return handleValidationErrors();
  }

  if (!getCombination()) {
    send({ message: t('product.attributes.notValidVariation'), type: 'negative' });
    return false;
  }

  // LACCICO: Händler (Klasse 7) bestellen über die Bestellliste statt über den Warenkorb (N 23.11.2026)
  if (istHaendler.value) {
    aufHaendlerListe(laccicoZeileAusProdukt(props.product, Number(quantitySelectorValue.value)));
    send({ message: haendlerText.value.aufListeOk, type: 'positive' });
    return true;
  }

  const addedToCart = await addToCart({
    productId: Number(productGetters.getId(props?.product)),
    quantity: Number(quantitySelectorValue.value),
    basketItemOrderParams: getPropertiesForCart(),
  });

  if (!addedToCart && Number(quantitySelectorValue.value) > 1) {
    vorrat.value = await laccicoVorratPruefen(productGetters.getVariationId(props.product), Number(quantitySelectorValue.value));
  }

  if (addedToCart) {
    quickCheckout
      ? openQuickCheckout(props?.product, quantitySelectorValue.value)
      : send({ message: t('cart.itemAdded'), type: 'positive' });

    if (getSetting() === '0') {
      send({ message: t('error.notificationsItemBundleSplitted'), type: 'warning' });
    }
  }

  return addedToCart;
};

const paypalHandleAddToCart = async (callback: PayPalAddToCartCallback) => {
  const added = await handleAddToCart(false);

  callback(added);
};

const changeQuantity = (quantity: string) => {
  quantitySelectorValue.value = Number(quantity);
};

const isReviewsAccordionOpen = () => {
  const customerReviewsAccordionDetailsElement = document.querySelector('#customerReviewsAccordion')
    ?.firstChild as HTMLDetailsElement;

  return customerReviewsAccordionDetailsElement.open;
};

const openReviewsAccordion = () => {
  const customerReviewsClickElement = document.querySelector('#customerReviewsClick') as HTMLElement;
  customerReviewsClickElement?.click();
};

const isSalableText = computed(() => (productGetters.isSalable(props?.product) ? '' : t('product.notAvailable')));
const isNotValidVariation = computed(() => (getCombination() ? '' : t('product.attributes.notValidVariation')));
const showPayPalButtons = computed(() => Boolean(getCombination()) && productGetters.isSalable(props?.product));

const scrollToReviews = () => {
  if (!isReviewsAccordionOpen()) {
    openReviewsAccordion();
  }

  if (reviewArea.value) {
    reviewArea.value.scrollIntoView({ behavior: 'smooth' });
  }
};
</script>
