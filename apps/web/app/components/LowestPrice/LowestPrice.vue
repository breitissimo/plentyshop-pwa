<template>
  <div v-if="showLowestPrice" class="text-sm mb-2">
    {{ t('product.lowestPrice', { price: format(lowestPrice) }) }}
  </div>
</template>

<script setup lang="ts">
import type { LowestPriceProps } from '~/components/LowestPrice/types';
import { laccicoKartenPreis } from '~~/modules/laccico/runtime/utils/laccicoKarte';

const props = defineProps<LowestPriceProps>();
const { format } = usePriceFormatter();

/**
 * LACCICO (N 04.12.2026): Der Hinweis „Niedrigster Preis der letzten 30 Tage“ steht nur dort, wo ein Streichpreis
 * gezeigt wird, und nennt genau diesen Preis (§ 11 PAngV). Ob die Bedingung erfüllt ist, entscheidet `laccicoKartenPreis`.
 */
const lowestPrice = computed(() => laccicoKartenPreis(props.product).durchgestrichen);
const showLowestPrice = computed(() => lowestPrice.value > 0);
</script>
