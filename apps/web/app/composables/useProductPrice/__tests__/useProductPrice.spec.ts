import type { Product } from '@plentymarkets/shop-api';
import { ProductPriceFixture } from '../../../../__tests__/__mocks__/product-price.mock';
import { useProductPrice } from '../useProductPrice';

const productWithPrices = {
  ...ProductPriceFixture,
  prices: {
    ...ProductPriceFixture.prices,
    specialOffer: { unitPrice: { value: 0 } },
    rrp: { unitPrice: { value: 120 } },
    graduatedPrices: [
      {
        price: {
          value: 90,
          formatted: 'EUR 90.00',
        },
        unitPrice: {
          value: 90,
          formatted: 'EUR 90.00',
        },
      },
    ],
  },
};

let product = { ...productWithPrices };
describe('useProductPrice', () => {
  beforeEach(() => {
    product = { ...productWithPrices };
  });

  // LACCICO (05.12.2026): Preis für 1 Paar statt günstigstem Mengenpreis; Streichpreis nur bei Sonderangebot gegen den
  // 30-Tage-Tiefstpreis (§ 11 PAngV, N 04.12.2026), kein UVP.
  it('should return the price for one pair, not the cheapest graduated price', () => {
    const { price } = useProductPrice(product as Product);

    expect(price.value).toBe(100);
  });

  it('should return special offer price if it is cheaper', () => {
    product.prices.specialOffer.unitPrice.value = 70;
    const { price } = useProductPrice(product as Product);

    expect(price.value).toBe(70);
  });

  it('should ignore a special offer that is more expensive than the regular price', () => {
    product.prices.specialOffer.unitPrice.value = 101;
    const { price } = useProductPrice(product as Product);

    expect(price.value).toBe(100);
  });

  it('should return no crossed price without special offer (no RRP comparison)', () => {
    product.prices.specialOffer.unitPrice.value = 0;
    const { crossedPrice } = useProductPrice(product as Product);

    expect(crossedPrice.value).toBeNull();
  });

  it('should cross out the lowest price of the last 30 days for a special offer', () => {
    product.prices.specialOffer.unitPrice.value = 70;
    const { crossedPrice } = useProductPrice(product as Product);

    expect(crossedPrice.value).toBe(80);
  });
});
