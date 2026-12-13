<template>
  <div>
    <UiHeaderBlocks />

    <NarrowContainer v-if="breadcrumbs?.length" class="p-4">
      <LazyUiBreadcrumbs :breadcrumbs="breadcrumbs" />
    </NarrowContainer>
    <main>
      <slot />
    </main>
    <Cookiebar />
    <PreviewMode />
    <UiFooterBlocks />
    <!-- LACCICO: Händler-Bestellliste als Leiste am unteren Rand, nur Kundenklasse 7 (N 23.11.2026) -->
    <ClientOnly>
      <LaccicoHaendlerListe />
      <!-- LACCICO: Artikelansicht als Fenster über der Kategorie (N 03.12.2026, Vorbild Knuspr) -->
      <LaccicoArtikelFenster />
      <!-- LACCICO: Artikelvergleich, Leiste unten und Fenster (N 13.12.2026) -->
      <LaccicoVergleich />
    </ClientOnly>
    <LazyQuickCheckout v-if="isOpen" :product="product" />
  </div>
</template>

<script setup lang="ts">
import type { DefaultLayoutProps } from '~/layouts/types';
import LaccicoHaendlerListe from '~~/modules/laccico/runtime/components/LaccicoHaendlerListe.vue';
import LaccicoArtikelFenster from '~~/modules/laccico/runtime/components/LaccicoArtikelFenster.vue';
import LaccicoVergleich from '~~/modules/laccico/runtime/components/LaccicoVergleich.vue';

defineProps<DefaultLayoutProps>();

const { setLogoMeta } = useStructuredData();
const { isOpen, product } = useQuickCheckout();
setLogoMeta();
</script>
