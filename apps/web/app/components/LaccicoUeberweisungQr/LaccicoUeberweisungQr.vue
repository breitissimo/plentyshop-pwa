<template>
  <!-- LACCICO: Überweisungs-QR-Code (GiroCode) für Vorkasse. Entsteht im Browser aus den Auftragsdaten,
       ohne fremden Dienst und ohne öffentliche Abfrage (anders als das Ceres-Plugin WebWikinger). -->
  <div v-if="qrPfad" class="mt-4" data-testid="laccico-ueberweisung-qr">
    <h2 class="font-medium text-base">{{ text.ueberschrift }}</h2>
    <p class="mb-2">{{ text.hinweis }}</p>
    <svg
      :viewBox="`0 0 ${qrGroesse} ${qrGroesse}`"
      class="w-40 h-40 bg-white border border-neutral-200 rounded"
      shape-rendering="crispEdges"
      role="img"
      :aria-label="text.ueberschrift"
    >
      <path :d="qrPfad" fill="#000000" />
    </svg>
    <p class="mt-2 text-xs text-neutral-500">{{ text.zweck }}: {{ verwendungszweck }}</p>
  </div>
</template>

<script setup lang="ts">
import { orderConfirmationGetters, orderGetters } from '@plentymarkets/shop-api';
import { encode } from 'uqr';
import type { LaccicoUeberweisungQrProps } from './types';

const props = defineProps<LaccicoUeberweisungQrProps>();
const { locale } = useI18n();

const LACCICO_QR_TEXTE = {
  de: {
    ueberschrift: 'Mit Banking-App bezahlen',
    hinweis: 'Scannen Sie den Code mit Ihrer Banking-App. Empfänger, IBAN, Betrag und Verwendungszweck werden übernommen.',
    zweck: 'Verwendungszweck',
  },
  en: {
    ueberschrift: 'Pay with your banking app',
    hinweis: 'Scan the code with your banking app. Recipient, IBAN, amount and payment reference are filled in for you.',
    zweck: 'Payment reference',
  },
  fr: {
    ueberschrift: 'Payer avec votre application bancaire',
    hinweis:
      'Scannez le code avec votre application bancaire. Le bénéficiaire, l’IBAN, le montant et la référence sont repris automatiquement.',
    zweck: 'Référence',
  },
};

const text = computed(
  () =>
    LACCICO_QR_TEXTE[
      (locale.value as keyof typeof LACCICO_QR_TEXTE) in LACCICO_QR_TEXTE
        ? (locale.value as keyof typeof LACCICO_QR_TEXTE)
        : 'de'
    ],
);

/** Verwendungszweck für alle Sprachen gleich, damit die Zahlung in der Buchhaltung zuzuordnen ist (N 02.12.2026). */
const verwendungszweck = computed(() => `Auftrag ${orderGetters.getId(props.order)}`);

const giroCode = computed(() => {
  const bankDetails = orderGetters.getOrderPaymentBankDetails(props.order);
  // Nicht bei bezahlten oder stornierten Aufträgen: Plentys Regel „Zahlung möglich bis Status 3.4“ (Vorkasse startet mit 3, Storno 8).
  if (
    !bankDetails ||
    orderConfirmationGetters.isOrderPaid(props.order) ||
    !orderConfirmationGetters.orderStatusValidForPayment(props.order)
  ) {
    return null;
  }
  if (orderGetters.getCurrency(props.order) !== 'EUR') {
    return null;
  }
  return erzeugeGiroCode({
    bic: orderGetters.getOrderPaymentBankDetailsSwift(bankDetails),
    name: orderGetters.getOrderPaymentBankDetailsHolder(bankDetails),
    iban: orderGetters.getOrderPaymentBankDetailsIban(bankDetails),
    betrag: orderGetters.getTotal(orderGetters.getTotals(props.order)),
    verwendungszweck: verwendungszweck.value,
  });
});

const qrCode = computed(() => (giroCode.value ? encode(giroCode.value, { ecc: 'M', border: 2 }) : null));
const qrGroesse = computed(() => qrCode.value?.size ?? 0);

/** Ein SVG-Pfad mit einem Quadrat je dunklem Modul (kein v-html nötig). */
const qrPfad = computed(() => {
  if (!qrCode.value) {
    return '';
  }
  const teile: string[] = [];
  qrCode.value.data.forEach((zeile, y) => {
    zeile.forEach((dunkel, x) => {
      if (dunkel) {
        teile.push(`M${x} ${y}h1v1h-1z`);
      }
    });
  });
  return teile.join('');
});
</script>
