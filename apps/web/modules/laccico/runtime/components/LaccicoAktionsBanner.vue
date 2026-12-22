<template>
  <section v-if="zeigen" class="laccico-aktion" data-testid="laccico-aktionsbanner" :aria-label="text.titel">
    <div class="laccico-aktion-innen flex flex-col @md:flex-row items-center justify-between gap-3 @md:gap-6">
      <div class="flex flex-col @md:flex-row items-center gap-1 @md:gap-6 text-center @md:text-left">
        <span class="laccico-aktion-titel">{{ text.titel }}</span>
        <span class="flex flex-col">
          <span class="laccico-aktion-angebot">{{ text.angebot }}</span>
          <span class="text-sm">{{ text.fuss }}</span>
        </span>
      </div>
      <NuxtLink :to="localePath(text.ziel)" class="laccico-aktion-knopf" data-testid="laccico-aktionsbanner-link">
        {{ text.knopf }}
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useLaccicoAktion } from '../utils/laccicoAktion';
import { useLaccicoHaendler } from '../utils/laccicoHaendlerListe';

/**
 * Aktionsbanner oben auf der Startseite (XMAS Sale, Auftrag N 22.12.2026). Erscheint nur im Aktionszeitraum
 * (`LACCICO_AKTION`) oder mit `?aktion=vorschau`, nicht für Händler. Ziel: Farbwelten entdecken (Kategorie 731).
 */
const aktionAktiv = useLaccicoAktion();
const { istHaendler } = useLaccicoHaendler();
const { locale } = useI18n();
const localePath = useLocalizedPath();

const TEXTE = {
  de: {
    titel: 'XMAS Sale',
    angebot: '40 % Rabatt ab 50 € Warenwert',
    fuss: 'Bis einschließlich 04.01.2027 · Rabatt wird im Warenkorb abgezogen',
    knopf: 'Farben entdecken',
    ziel: '/farbwelten-entdecken',
  },
  en: {
    titel: 'XMAS Sale',
    angebot: '40 % off orders from €50',
    fuss: 'Until 4 January 2027 inclusive · discount deducted in the basket',
    knopf: 'Discover colours',
    ziel: '/discover-worlds-of-color',
  },
  fr: {
    titel: 'XMAS Sale',
    angebot: '40 % de remise dès 50 € d’achat',
    fuss: 'Jusqu’au 4 janvier 2027 inclus · remise déduite dans le panier',
    knopf: 'Découvrir les couleurs',
    ziel: '/decouvrir-les-univers-de-couleurs',
  },
};

const text = computed(() => TEXTE[locale.value as keyof typeof TEXTE] ?? TEXTE.de);
const zeigen = computed(() => aktionAktiv.value && !istHaendler.value);
</script>

<style scoped>
.laccico-aktion {
  background: #a3262a;
  color: #fff;
  padding: 1rem;
}
.laccico-aktion-innen {
  max-width: 1280px;
  margin: 0 auto;
}
.laccico-aktion-titel {
  font-size: 2rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  line-height: 1.1;
}
.laccico-aktion-angebot {
  font-size: 1.25rem;
  font-weight: 600;
}
.laccico-aktion-knopf {
  background: #fff;
  color: #a3262a;
  font-weight: 600;
  padding: 0.6rem 1.4rem;
  border-radius: 0.375rem;
  white-space: nowrap;
}
.laccico-aktion-knopf:hover {
  background: #f6efe6;
}
</style>
