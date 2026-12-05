import { laccicoKartenPreis } from '~~/modules/laccico/runtime/utils/laccicoKarte';
import type { Product } from '@plentymarkets/shop-api';

/**
 * @description Composable for managing product prices.
 * @example
 * ``` ts
 * const { price, crossedPrice } = useProductPrice();
 * useProductPrice({} as Product);
 * ```
 */

export const useProductPrice = (product: Product) => {
  // LACCICO (Livegang 6.6, 05.12.2026): Preis für 1 Paar wie auf der Seite und im Google-Feed (Angebotspreis, falls
  // günstiger). Der Plenty-Standard nahm den günstigsten Mengenpreis (z. B. 3,99 statt 4,99 €); Google vergleicht
  // den Preis in den Produktdaten der Seite mit dem Feed.
  const price = computed(() => laccicoKartenPreis(product).preis);

  // LACCICO (N 04.12.2026): Streichpreis nur nach § 11 PAngV (Sonderangebot gegen 30-Tage-Tiefstpreis), kein UVP;
  // gilt damit auch für den ListPrice in den strukturierten Daten für Google.
  const crossedPrice = computed(() => laccicoKartenPreis(product).durchgestrichen || null);

  return {
    price,
    crossedPrice,
  };
};
