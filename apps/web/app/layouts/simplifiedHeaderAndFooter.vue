<template>
  <div>
    <UiSimplifiedHeader />
    <main>
      <slot />
    </main>
    <NuxtLazyHydrate when-idle>
      <Cookiebar />
      <PreviewMode />
    </NuxtLazyHydrate>
    <UiFooterBlocks />
    <!-- LACCICO: Artikelfenster auch in der Kasse (Zettel N 04.12.2026) -->
    <ClientOnly>
      <LaccicoArtikelFenster />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import LaccicoArtikelFenster from '~~/modules/laccico/runtime/components/LaccicoArtikelFenster.vue';
usePageTitle();
useStructuredData().setLogoMeta();
</script>
