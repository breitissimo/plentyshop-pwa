<template>
  <header>
    <UiButton
      v-if="!disableCloseButton"
      :aria-label="t('common.navigation.closeDialog')"
      type="button"
      square
      variant="tertiary"
      class="absolute right-2 top-2"
      @click="$emit('confirmCancel')"
    >
      <SfIconClose />
    </UiButton>
    <h3 id="address-modal-title" class="text-neutral-900 text-lg md:text-2xl font-bold mb-6">
      {{ t('checkout.payment.creditCard') }}
    </h3>
  </header>
  <div id="pay-container" class="payment-container">
    <div class="row">
      <div class="grid-cols-12">
        <UiFormLabel class="pl-2">{{ t('paypalPayment.unbrandedCardNumber') }} *</UiFormLabel>
        <div id="card-number" />
      </div>
    </div>

    <div class="grid grid-cols-2 gap-x-5 mt-5">
      <div>
        <div class="grid-cols-12">
          <UiFormLabel class="pl-2">{{ t('paypalPayment.unbrandedExpirationDate') }} *</UiFormLabel>
          <div id="expiration-date" />
        </div>
      </div>
      <div>
        <div class="grid-cols-12">
          <UiFormLabel class="pl-2">{{ t('paypalPayment.unbrandedCvv') }} *</UiFormLabel>
          <div id="credit-card-cvv" />
        </div>
      </div>
    </div>

    <p class="text-sm text-neutral-500 mt-4 mb-2">* {{ t('contact.form.asterixHint') }}</p>

    <div class="flex justify-end gap-x-4 mt-6">
      <div>
        <UiButton type="button" :disabled="disableCloseButton" variant="secondary" @click="confirmCancel">{{
          t('paypalPayment.unbrandedCancel')
        }}</UiButton>
      </div>
      <div>
        <UiButton id="creditcard-pay-button" type="submit" :disabled="loading" data-testid="pay-creditcard-button">
          <SfLoaderCircular v-if="loading" class="flex justify-center items-center" size="sm" />
          <span v-else>
            {{ t('paypalPayment.unbrandedPay') }}
          </span>
        </UiButton>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { cartGetters, orderGetters } from '@plentymarkets/shop-api';
import { SfIconClose, SfLoaderCircular } from '@storefront-ui/vue';
import type { CardFieldsOnApproveData } from '@paypal/paypal-js';
import { usePayPal } from '../composables/usePayPal';
import type { PayPalCreditPropsType } from '../types';

const { data: cart, deleteCart } = useCart();
const { send } = useNotification();
const { getScript, createTransaction, captureOrder, createPlentyPaymentFromPayPalOrder, createPlentyOrder } =
  usePayPal();
const loading = ref(false);
const emit = defineEmits(['confirmPayment', 'confirmCancel', 'on-payed']);
const localePath = useLocalizedPath();
const { createOrderLoading: processingOrder } = useDynamicPaymentButtons();
const props = defineProps<PayPalCreditPropsType>();
const currency = computed(() => cartGetters.getCurrency(cart.value) || (useAppConfig().fallbackCurrency as string));
const paypal = await getScript(currency.value);
const { emit: emitPlentyEvent } = usePlentyEvent();
const disableCloseButton = computed(() => processingOrder.value || loading.value);

const LACCICO_HINWEIS_ID = 'laccico-zahlung-abschliessen';
/** Heller Hinweis über der ganzen Seite, bis die Bestätigung geladen ist (außerhalb von Vue, die Seite lädt danach neu). */
const laccicoHinweisZeigen = () => {
  if (document.getElementById(LACCICO_HINWEIS_ID)) {
    return;
  }
  const hinweis = document.createElement('div');
  hinweis.id = LACCICO_HINWEIS_ID;
  hinweis.setAttribute('role', 'status');
  hinweis.setAttribute('data-testid', LACCICO_HINWEIS_ID);
  hinweis.style.cssText =
    'position:fixed;inset:0;z-index:2147483647;background:rgba(255,255,255,0.97);display:flex;align-items:center;justify-content:center;padding:2rem;text-align:center;font-size:1.125rem;font-weight:500;color:#262626';
  hinweis.textContent = t('laccicoZahlung.abschliessen');
  document.body.appendChild(hinweis);
};
const laccicoHinweisEntfernen = () => {
  document.getElementById(LACCICO_HINWEIS_ID)?.remove();
};

const confirmCancel = () => {
  emit('confirmCancel');
};

onMounted(() => {
  if (paypal && paypal.CardFields) {
    const cardFields = paypal.CardFields({
      async createOrder() {
        loading.value = true;
        const data = await createTransaction({
          type: props.order ? 'order' : 'basket',
          plentyOrderId: props?.order?.order?.id,
        });

        if (!props.order) {
          if (!(await useCartStockReservation().reserve())) {
            loading.value = false;
            return '';
          }
        }

        return data?.id ?? '';
      },
      async onApprove(data: CardFieldsOnApproveData) {
        // LACCICO 09.12.2026 (Testkäufe 164803/164804): Nach der Zahlung leerte der Shop den Warenkorb bei offenem
        // Kartenfenster; das Fenster leerte sich und der Wechsel zur Bestätigung blieb hängen. Jetzt: Hinweis über der
        // ganzen Seite, Auftrag abschließen, Warenkorb auf dem Server leeren, dann die Bestätigung frisch laden.
        if (!props.order) {
          laccicoHinweisZeigen();
        }
        const order = props.order ?? (await createPlentyOrder());
        if (order?.order?.id) {
          await captureOrder(data.orderID);
          await createPlentyPaymentFromPayPalOrder(data.orderID, order.order.id);

          if (!props.order) {
            processingOrder.value = true;
            emitPlentyEvent('frontend:orderCreated', order);
            try {
              await deleteCart();
            } catch {
              // Warenkorb leeren ist Komfort; der Auftrag steht bereits
            }
            const bestaetigung = localePath(
              `${paths.confirmation}/${orderGetters.getId(order)}/${orderGetters.getAccessKey(order)}`,
            );
            // kurzer Vorlauf, damit GA4/Ads den Kauf noch senden
            setTimeout(() => {
              window.location.assign(bestaetigung);
            }, 300);
            return;
          } else {
            emit('on-payed');
          }
        }
        laccicoHinweisEntfernen();
        loading.value = false;
      },
      async onError() {
        laccicoHinweisEntfernen();
        await useCartStockReservation().unreserve();
        send({
          type: 'negative',
          message: t('paypalPayment.errorMessageCreditCard'),
        });
        loading.value = false;
      },
      style: {
        '.invalid': {
          color: 'red',
        },
      },
    });

    if (cardFields.isEligible()) {
      const button = document.querySelector('#creditcard-pay-button');

      const number = cardFields.NumberField({
        placeholder: '4111 1111 1111 1111',
      });
      number.render('#card-number');

      const cvv = cardFields.CVVField({
        placeholder: '123',
      });
      cvv.render('#credit-card-cvv');

      const expiry = cardFields.ExpiryField({
        placeholder: 'MM/YY',
      });
      expiry.render('#expiration-date');

      button?.addEventListener('click', () => {
        cardFields.submit();
      });
    }
  } else {
    confirmCancel();
  }
});
</script>
