<template>
  <NuxtLazyHydrate when-visible>
    <template v-if="data">
      <ConfirmationPageContent :order="data" />
    </template>
  </NuxtLazyHydrate>
  <NuxtLazyHydrate when-visible>
    <template v-if="error">
      <SoftLogin :error="error" @submit="tryLoadAfterSoftLogin" />
    </template>
  </NuxtLazyHydrate>
</template>

<script setup lang="ts">
import type { OrderSearchParams } from '@plentymarkets/shop-api';
import type { Locale } from '#i18n';

defineI18nRoute({
  locales: process.env.LANGUAGELIST?.split(',') as Locale[],
});

const route = useRoute();
const { data, error, fetchOrder, fetchOrderClient } = useCustomerOrder('soft-login');
const { send } = useNotification();

definePageMeta({
  pageType: 'static',
});

// LACCICO 10.12.: Bei Login-, PLZ- und Namensabfrage erklärt SoftLogin die Lage selbst; Plentys Rohtext
// („Additional authentication required“, nur englisch) nicht zusätzlich als Hinweis zeigen.
const SOFT_LOGIN_TYPES = ['login', 'postcode', 'name'];
const warnIfUnexpected = (value: typeof error.value) => {
  if (!value) {
    return;
  }
  const authType = value.error?.data?.authType ?? value.error?.data?.type ?? '';
  if (SOFT_LOGIN_TYPES.includes(authType)) {
    return;
  }
  send({
    type: 'warning',
    message: value.error.message,
  });
};

warnIfUnexpected(error.value);

watch(
  () => error.value,
  (value) => {
    warnIfUnexpected(value);
  },
);

const createParams = (type?: string, value?: string) => {
  const params: OrderSearchParams = {
    orderId: route.params.orderId as string,
    accessKey: route.params.accessKey as string,
  };

  if (type === 'name' && value) {
    params.name = value;
  } else if (type === 'postcode' && value) {
    params.postcode = value;
  }
  return params;
};

const tryLoadInitialOrder = async (type?: string, value?: string) => {
  const params = createParams(type, value);
  await fetchOrder(params);
};

const tryLoadAfterSoftLogin = async (type?: string, value?: string) => {
  const params = createParams(type, value);
  await fetchOrderClient(params);
};

await tryLoadInitialOrder();
</script>
