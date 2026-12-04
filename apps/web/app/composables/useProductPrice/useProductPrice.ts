import { laccicoKartenPreis } from '~~/modules/laccico/runtime/utils/laccicoKarte';
import type { Product } from '@plentymarkets/shop-api';
import { productGetters } from '@plentymarkets/shop-api';

/**
 * @description Composable for managing product prices.
 * @example
 * ``` ts
 * const { price, crossedPrice } = useProductPrice();
 * useProductPrice({} as Product);
 * ```
 */

export const useProductPrice = (product: Product) => {
  const specialOffer = productGetters.getSpecialOffer(product);
  const graduatedPrices = productGetters.getGraduatedPrices(product);

  const price = computed(() => {
    if (graduatedPrices.length) {
      return specialOffer && specialOffer < productGetters.getCheapestGraduatedPrice(product)
        ? specialOffer
        : productGetters.getCheapestGraduatedPrice(product);
    }

    const priceValue = productGetters.getPrice(product) ?? 0;
    return specialOffer && specialOffer < priceValue ? specialOffer : priceValue;
  });

  // LACCICO (N 04.12.2026): Streichpreis nur nach § 11 PAngV (Sonderangebot gegen 30-Tage-Tiefstpreis), kein UVP;
  // gilt damit auch für den ListPrice in den strukturierten Daten für Google.
  const crossedPrice = computed(() => laccicoKartenPreis(product).durchgestrichen || null);

  return {
    price,
    crossedPrice,
  };
};
