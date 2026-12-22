<template>
  <!-- LACCICO (N 13.12.2026): Leiste unten mit den gemerkten Artikeln und Vergleichsfenster -->
  <div v-if="vergleich.liste.value.length && !vergleich.offen.value" class="laccico-vergleich-leiste" data-testid="laccico-vergleich-leiste">
    <div class="laccico-vergleich-leiste-bilder">
      <img v-for="eintrag in vergleich.liste.value" :key="eintrag.itemId" :src="eintrag.bild" :alt="eintrag.name" :title="eintrag.name" />
    </div>
    <button type="button" class="laccico-vergleich-leeren" @click="vergleich.leeren">{{ text.leeren }}</button>
    <UiButton size="sm" data-testid="laccico-vergleich-oeffnen" @click="vergleich.offen.value = true">
      {{ text.vergleichen }} ({{ vergleich.liste.value.length }})
    </UiButton>
  </div>

  <UiModal
    v-if="vergleich.offen.value"
    v-model="vergleich.offen.value"
    tag="section"
    class="laccico-vergleich-fenster m-0 p-0 overflow-auto"
    :aria-label="text.titel"
    data-testid="laccico-vergleich-fenster"
  >
    <div class="laccico-vergleich-kopf">
      <h2 class="font-bold text-lg">{{ text.titel }}</h2>
      <UiButton type="button" variant="secondary" square :aria-label="text.schliessen" @click="vergleich.offen.value = false">
        <SfIconClose />
      </UiButton>
    </div>
    <div class="laccico-vergleich-tabelle-huelle">
      <table class="laccico-vergleich-tabelle">
        <thead>
          <tr>
            <th scope="col" class="laccico-vergleich-ecke" />
            <th v-for="eintrag in vergleich.liste.value" :key="eintrag.itemId" scope="col">
              <NuxtLink :to="eintrag.pfad" class="laccico-vergleich-artikel" @click="vergleich.offen.value = false">
                <img :src="eintrag.bild" :alt="eintrag.name" />
                <span>{{ eintrag.name }}</span>
              </NuxtLink>
              <button type="button" class="laccico-vergleich-entfernen" @click="vergleich.entfernen(eintrag.itemId)">
                {{ text.entfernen }}
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">{{ text.preis }}</th>
            <td v-for="eintrag in vergleich.liste.value" :key="eintrag.itemId">
              <span class="font-bold">{{ format(preisFuer(eintrag).preis) }}*</span>
              <span v-if="preisFuer(eintrag).durchgestrichen" class="ml-2 text-neutral-500 line-through">
                {{ format(preisFuer(eintrag).durchgestrichen) }}
              </span>
              <span v-if="(wahlen[eintrag.itemId]?.menge ?? 1) > 1" class="block text-xs text-neutral-500">
                {{ text.beiMenge.replace('{n}', String(wahlen[eintrag.itemId]?.menge)) }}
              </span>
            </td>
          </tr>
          <!-- Kaufen wie auf der Kachel (N 13.12.2026): Länge, Menge, Warenkorb; Preis oben nach Mengenrabatt -->
          <tr class="laccico-vergleich-kauf">
            <th scope="row">{{ text.kaufen }}</th>
            <td v-for="eintrag in vergleich.liste.value" :key="eintrag.itemId">
              <LaccicoKartenKauf :item-id="eintrag.itemId" :weiter="eintrag.pfad" :offen="true" @wahl="wahlen[eintrag.itemId] = $event" />
            </td>
          </tr>
          <tr>
            <th scope="row">{{ text.bewertung }}</th>
            <td v-for="eintrag in vergleich.liste.value" :key="eintrag.itemId">
              <span v-if="eintrag.bewertungen" class="inline-flex items-center gap-1">
                <SfRating size="xs" :half-increment="true" :value="eintrag.bewertung" :max="5" />
                <span class="text-neutral-500">({{ eintrag.bewertungen }})</span>
              </span>
              <span v-else class="text-neutral-500">{{ text.keine }}</span>
            </td>
          </tr>
          <tr v-for="merkmal in vergleich.merkmalZeilen.value" :key="merkmal" :class="{ 'laccico-vergleich-gleich': alleGleich(merkmal) }">
            <th scope="row">{{ merkmal }}</th>
            <td v-for="eintrag in vergleich.liste.value" :key="eintrag.itemId">{{ eintrag.merkmale[merkmal] || '–' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </UiModal>
</template>

<script setup lang="ts">
import { SfIconClose, SfRating } from '@storefront-ui/vue';
import { useLaccicoVergleich } from '../utils/laccicoVergleich';
import { useLaccicoVergleichTexte } from '../utils/laccicoVergleichTexte';
import type { LaccicoKartenPreis, LaccicoKartenWahl, LaccicoVergleichEintrag } from '../utils/types';
import { laccicoEndkundenPreis, laccicoProzent } from '../utils/laccicoKarte';
import { useLaccicoAktion } from '../utils/laccicoAktion';
import LaccicoKartenKauf from './LaccicoKartenKauf.vue';

const vergleich = useLaccicoVergleich();
const text = useLaccicoVergleichTexte();
const { format } = usePriceFormatter();

onMounted(vergleich.laden);

/** Auswahl je Artikel aus der Kaufzeile (Länge, Menge, Preis der Länge) */
const wahlen = reactive<Record<string, LaccicoKartenWahl>>({});
const { istHaendler } = useLaccicoHaendler();
const laccicoAktionAktiv = useLaccicoAktion();

/**
 * Preis je Paar wie auf der Kachel (ProductCard): Endkunden nach Warenwert-Staffel für die gewählte Menge,
 * Händler den Staffelpreis, den die Kaufzeile für Länge und Menge meldet.
 */
const preisFuer = (eintrag: LaccicoVergleichEintrag): LaccicoKartenPreis => {
  const wahl = wahlen[eintrag.itemId];
  const preis = wahl?.preis ?? eintrag.preis;
  const durchgestrichen = wahl?.preis ? (wahl.durchgestrichen ?? 0) : eintrag.durchgestrichen;
  if (istHaendler.value) {
    return { preis, durchgestrichen: 0, prozent: 0 };
  }
  return laccicoEndkundenPreis({ preis, durchgestrichen, prozent: laccicoProzent(preis, durchgestrichen) }, wahl?.menge ?? 1, laccicoAktionAktiv.value);
};

/** Gleiche Werte bei allen Artikeln grau, damit die Unterschiede auffallen. */
const alleGleich = (merkmal: string) => {
  const werte = vergleich.liste.value.map((e) => e.merkmale[merkmal] || '');
  return werte.length > 1 && werte.every((w) => w === werte[0]);
};
</script>
