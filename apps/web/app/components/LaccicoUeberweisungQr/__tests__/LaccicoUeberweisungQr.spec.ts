import { mount } from '@vue/test-utils';
import type { Order } from '@plentymarkets/shop-api';
import LaccicoUeberweisungQr from '../LaccicoUeberweisungQr.vue';

type TestAuftrag = {
  id: string;
  bezahlt: boolean;
  status: number;
  waehrung: string;
  summe: number;
  bank: { accountOwner: string; iban: string; swift: string } | null;
};

vi.mock('@plentymarkets/shop-api', () => ({
  orderGetters: {
    getId: (order: TestAuftrag) => order.id,
    getCurrency: (order: TestAuftrag) => order.waehrung,
    getTotals: (order: TestAuftrag) => order.summe,
    getTotal: (summe: number) => summe,
    getOrderPaymentBankDetails: (order: TestAuftrag) => order.bank,
    getOrderPaymentBankDetailsHolder: (bank: TestAuftrag['bank']) => bank?.accountOwner ?? '',
    getOrderPaymentBankDetailsIban: (bank: TestAuftrag['bank']) => bank?.iban ?? '',
    getOrderPaymentBankDetailsSwift: (bank: TestAuftrag['bank']) => bank?.swift ?? '',
  },
  orderConfirmationGetters: {
    isOrderPaid: (order: TestAuftrag) => order.bezahlt,
    orderStatusValidForPayment: (order: TestAuftrag) => order.status <= 3.4,
  },
}));

const VORKASSE: TestAuftrag = {
  id: '164456',
  bezahlt: false,
  status: 3,
  waehrung: 'EUR',
  summe: 23.9,
  bank: { accountOwner: 'Alexander Breitenbach', iban: 'DE89 3704 0044 0532 0130 00', swift: 'BYLADEM1001' },
};

const zeichne = (auftrag: TestAuftrag) =>
  mount(LaccicoUeberweisungQr, { props: { order: auftrag as unknown as Order } });

describe('LaccicoUeberweisungQr', () => {
  it('should show the QR code with the order reference for unpaid prepayment orders', () => {
    const wrapper = zeichne(VORKASSE);

    expect(wrapper.find('[data-testid="laccico-ueberweisung-qr"]').exists()).toBe(true);
    expect(wrapper.find('path').attributes('d')).toMatch(/^M\d+ \d+h1v1h-1z/);
    expect(wrapper.text()).toContain('Auftrag 164456');
  });

  it('should show nothing without bank details', () => {
    expect(zeichne({ ...VORKASSE, bank: null }).html()).not.toContain('laccico-ueberweisung-qr');
  });

  it('should show nothing when the order is already paid', () => {
    expect(zeichne({ ...VORKASSE, bezahlt: true }).html()).not.toContain('laccico-ueberweisung-qr');
  });

  it('should show nothing for cancelled orders', () => {
    expect(zeichne({ ...VORKASSE, status: 8 }).html()).not.toContain('laccico-ueberweisung-qr');
  });

  it('should show nothing for currencies other than EUR', () => {
    expect(zeichne({ ...VORKASSE, waehrung: 'CHF' }).html()).not.toContain('laccico-ueberweisung-qr');
  });
});
