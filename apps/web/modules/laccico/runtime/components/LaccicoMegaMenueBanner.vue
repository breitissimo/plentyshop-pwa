<template>
  <div class="flex flex-col items-center" :style="{ width: breite + 'px' }" @mouseleave="serienOffen = false">
    <NuxtLink
      :to="link"
      class="block group/banner focus-visible:outline focus-visible:rounded-md"
      data-testid="laccico-megamenue-banner"
      @mouseenter="serienOffen = true"
      @focus="serienOffen = true"
    >
      <div class="w-36 aspect-[4/3] rounded-md overflow-hidden bg-[#f4f2ee]">
        <img
          :src="bild"
          :alt="name"
          loading="lazy"
          class="w-full h-full object-cover transition-transform duration-300 group-hover/banner:scale-105"
        />
      </div>
      <span class="mt-2 block w-36 text-center font-medium typography-text-sm">{{ name }}</span>
    </NuxtLink>
    <!-- Zettel N 04.12.2026: unter dem Banner die Serien dieses Stils, Klick führt direkt in die Linie unter Form & Durchmesser.
         N 09.12.2026: klappen erst auf, wenn man auf das Bannerbild zeigt, und bleiben offen, solange man im Menübild bleibt -->
    <div
      v-if="serien.length"
      class="grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none"
      :class="serienOffen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
      @focusin="serienOffen = true"
    >
    <div class="overflow-hidden">
    <div class="mt-4 flex justify-center gap-3" data-testid="laccico-megamenue-stil-serien">
      <NuxtLink
        v-for="s in serien"
        :key="s.link"
        :to="s.link"
        class="w-24 block group/serie focus-visible:outline focus-visible:rounded-md"
        data-testid="laccico-megamenue-stil-serie"
      >
        <span class="block aspect-[4/3] rounded-md overflow-hidden bg-white">
          <img
            :src="s.bild"
            :alt="s.alt"
            loading="lazy"
            class="w-full h-full object-cover transition-transform duration-300 group-hover/serie:scale-105"
          />
        </span>
        <span class="mt-1 block text-center typography-text-xs">{{ s.kuerzel }}</span>
      </NuxtLink>
    </div>
    </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Bannerbild eines Hauptmenüpunkts ohne Unterkategorien (Business, Sneaker, Stiefel; N 22.11.2026).
 * Erscheint beim Überfahren direkt unter dem Menüpunkt, gleiche Kachelgröße wie die übrigen Menübilder (144 x 108 px), Klick führt auf die Kategorie.
 * Darunter die Serien des Stils (96 x 72 px, Zettel N 04.12.2026).
 * Ohne KI-Zeile (N 22.11.2026: im Menü nicht gewünscht; auf den Kategorieseiten steht sie unter dem Banner).
 */
import type { LaccicoStilSerie } from '~~/modules/laccico/runtime/utils/types';
import { laccicoStilBreite } from '~~/modules/laccico/runtime/utils/laccicoSerienbilder';

const props = withDefaults(defineProps<{ bild: string; name: string; link: string; serien?: LaccicoStilSerie[] }>(), {
  serien: () => [],
});

/** Gesamtbreite: Banner 144 px oder die Serienzeile (je 96 px, Abstand 12 px), was breiter ist. Nutzt die Navigation zum Mittigstellen. */
const breite = computed(() => laccicoStilBreite(props.serien.length));

/** Serienbilder aufgeklappt (N 09.12.2026: erst beim Zeigen auf das Bannerbild). */
const serienOffen = ref(false);
</script>
