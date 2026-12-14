<template>
  <!-- LACCICO (N 14.12.2026): unter dem Hauptbild die übrigen Artikel derselben Farbwelt als kleine Bilder -->
  <section
    v-if="treffer && sichtbar.length"
    ref="wurzel"
    class="laccico-farbraum"
    :class="props.content?.ort === 'kauf' ? '@md:hidden' : 'hidden @md:block'"
    data-testid="laccico-farbraum"
  >
    <h2 class="laccico-farbraum-titel">
      {{ titel }}
      <b v-if="welt" class="laccico-farbraum-welt">{{ welt.name }}</b>
    </h2>
    <!-- alle Farben der Serie; passen sie nicht in eine Reihe: zwei Reihen, gemeinsam seitlich wischen (N 14.12.2026 statt „+n“) -->
    <div class="laccico-farbraum-band" data-testid="laccico-farbraum-band">
      <ul v-for="(reihe, i) in reihen" :key="i" class="laccico-farbraum-liste">
        <li v-for="e in reihe" :key="e.itemId">
          <a
            :href="e.pfad"
            :title="e.name"
            class="laccico-farbraum-bild"
            data-testid="laccico-farbraum-artikel"
            @click="gehe($event, e)"
          >
            <img v-if="e.bild" :src="e.bild" :alt="e.name" loading="lazy" width="64" height="64" />
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { categoryTreeGetters } from '@plentymarkets/shop-api';
import type { LaccicoFarbraumEintrag } from '../../../utils/types';
import { useLaccicoFarbraum } from '../../../utils/laccicoFarbraum';
import { useLaccicoArtikelFenster } from '../../../utils/laccicoArtikelFenster';
import type { LaccicoFarbraumProps } from './types';

const props = defineProps<LaccicoFarbraumProps>();

/** Bildbreite 4rem plus Abstand 0,5rem in px, muss zu .laccico-farbraum-bild passen */
const FELD = 64;
const ABSTAND = 8;
const TEXTE = {
  de: { titel: 'Weitere {serie} Artikel in diesem Farbraum:' },
  en: { titel: 'More {serie} products in this colour range:' },
  fr: { titel: 'Autres articles {serie} dans cette gamme de couleurs :' },
} as const;

const { locale } = useI18n();
const { currentProduct } = useProducts();
const { data: baum } = useCategoryTree();
const { zustand, laden, fuerArtikel } = useLaccicoFarbraum();
const fenster = useLaccicoArtikelFenster();
const wurzel = ref<HTMLElement | null>(null);

const text = computed(
  () => TEXTE[(locale.value as keyof typeof TEXTE) in TEXTE ? (locale.value as keyof typeof TEXTE) : 'de'],
);
const itemId = computed(() => String(currentProduct.value?.item?.id ?? ''));
// zustand als Abhängigkeit, damit die Leiste erscheint, sobald die Farbwelten geladen sind
const treffer = computed(() => (zustand.value.geladen && itemId.value ? fuerArtikel(itemId.value) : null));
// Bilder je Reihe nach der Breite der Bildspalte (Artikelseite breiter als Artikelfenster)
const breite = ref(560);
const proReihe = computed(() => Math.max(3, Math.floor((breite.value + ABSTAND) / (FELD + ABSTAND))));
const sichtbar = computed(() => treffer.value?.eintraege ?? []);
// eine Reihe, wenn alles hineinpasst; sonst zwei gleich lange Reihen (Lesereihenfolge zeilenweise)
const reihen = computed(() => {
  const alle = sichtbar.value;
  if (alle.length <= proReihe.value) {
    return [alle];
  }
  const haelfte = Math.ceil(alle.length / 2);
  return [alle.slice(0, haelfte), alle.slice(haelfte)];
});
// „Weitere F6-CS Artikel in diesem Farbraum:“ (N 14.12.2026): {serie} = Linie des Artikels
const titel = computed(() =>
  (props.content?.text?.titel || text.value.titel).replace('{serie}', treffer.value?.linie ?? ''),
);
const welt = computed(() => {
  const knoten = treffer.value ? categoryTreeGetters.findCategoryById(baum.value, treffer.value.kategorieId) : null;
  return knoten
    ? { name: categoryTreeGetters.getName(knoten), link: categoryTreeGetters.generateCategoryLink(baum.value, knoten) }
    : null;
});

onMounted(laden);
let beobachter: ResizeObserver | null = null;
watch(wurzel, (el) => {
  beobachter?.disconnect();
  if (el) {
    breite.value = el.clientWidth;
    beobachter = new ResizeObserver(() => {
      breite.value = el.clientWidth;
    });
    beobachter.observe(el);
  }
});
onBeforeUnmount(() => beobachter?.disconnect());

/** Im Artikelfenster zeigt das Fenster den gewählten Artikel; auf der Artikelseite normaler Seitenwechsel. */
const gehe = async (e: MouseEvent, ziel: LaccicoFarbraumEintrag) => {
  if (e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
    return;
  }
  e.preventDefault();
  const imFenster = Boolean(wurzel.value?.closest('.laccico-artikelfenster'));
  if (imFenster && fenster.oeffnen(ziel.itemId, ziel.variationId, ziel.pfad)) {
    return;
  }
  await navigateTo(ziel.pfad);
};
</script>

<style>
.laccico-farbraum {
  margin-top: 1.5rem;
}
.laccico-farbraum-titel {
  font-size: 0.95rem;
  font-weight: 400;
  color: #4c595d;
  margin-bottom: 0.6rem;
}
.laccico-farbraum-welt {
  font-weight: 700;
  color: #4e6066;
}
.laccico-farbraum-band {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: thin;
  padding-bottom: 0.25rem;
}
.laccico-farbraum-liste {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.5rem;
}
.laccico-farbraum-liste > li {
  flex: 0 0 auto;
}
.laccico-farbraum-bild {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4rem;
  height: 4rem;
  overflow: hidden;
  border-radius: 0.375rem;
  border: 1px solid #e3e1dc;
  background: #f4f2ee;
  transition: border-color 0.15s;
}
.laccico-farbraum-bild:hover,
.laccico-farbraum-bild:focus-visible {
  border-color: #4e6066;
}
.laccico-farbraum-bild img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
