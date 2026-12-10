<template>
  <div
    ref="wurzel"
    class="laccico-kartenkauf"
    :class="{ offen: offen }"
    data-testid="laccico-kartenkauf"
    @pointerdown="handyAktion"
    @change="handyAktion"
  >
    <!-- Länge und Menge nebeneinander, Knopf darunter über die volle Breite (N 22.11.2026) -->
    <!-- Zettel N 03.12.2026: aufgeklappt erst nach Klick auf „+“ am Kachelbild (Vorbild Knuspr) oder bei gewählter Länge in der Seitenleiste;
         liegt über dem unteren Bildrand: oben die Länge, darunter für Endkunden „− Menge +“ wie bei Knuspr (ändert direkt den Warenkorb),
         für Firmenkunden die Mengenliste 1–100 mit Warenkorb-Knopf (N 03.12.2026), dazu „×“ (schließt wieder) -->
    <select
      v-if="offen"
      ref="laengeFeld"
      v-model="auswahl"
      class="laccico-kartenkauf-laenge"
      :class="{ 'laccico-laenge-fehlt': laengeFehlt }"
      :aria-label="text.laenge"
      data-testid="laccico-karte-laenge"
      @change="auswahlFertig"
      @focus="laden"
      @pointerdown="laden"
    >
      <option value="">{{ geladen ? text.waehlen : laedt ? '…' : text.waehlen }}</option>
      <option v-for="o in optionen" :key="o.variationId" :value="String(o.variationId)" :disabled="!o.verkaeuflich && !istHaendler">
        {{ o.laenge }}{{ o.verkaeuflich || istHaendler ? '' : ' – ' + text.ausverkauft }}
      </option>
    </select>
    <!-- Endkunden (N 03.12.2026): das „+“ bleibt immer „+“ an derselben Stelle. 1. Klick klappt die Länge auf, jeder weitere Klick
         legt 1 Paar der gewählten Länge in den Warenkorb (ohne Länge: Längenauswahl wird hervorgehoben). Links davon „− Anzahl“,
         solange etwas im Warenkorb liegt, sonst „×“ zum Zuklappen. -->
    <div v-if="offen && !istFirma" class="laccico-kartenkauf-stepper" data-testid="laccico-karte-stepper">
      <!-- Leiste wie Knuspr (Bild N 03.12.2026): links „−“ (bzw. „×“, solange nichts im Warenkorb liegt), Mitte Menge 1–100, rechts das „+“ -->
      <button
        v-if="imKorb"
        type="button"
        class="laccico-kartenkauf-schritt"
        :disabled="sendet"
        :aria-label="text.weniger"
        data-testid="laccico-karte-minus"
        @click="schritt(-1)"
      >
        <SfIconRemove size="sm" />
      </button>
      <button v-else type="button" class="laccico-kartenkauf-schritt" :aria-label="text.schliessen" data-testid="laccico-karte-zu" @click="emit('schliessen')">
        <SfIconClose size="sm" />
      </button>
      <select
        :value="imKorb || menge"
        class="laccico-kartenkauf-anzahl"
        :class="{ 'im-korb': imKorb }"
        :aria-label="imKorb ? text.imKorb : text.menge"
        :disabled="sendet"
        data-testid="laccico-karte-anzahl"
        @change="mengeGewaehlt($event)"
      >
        <option v-for="m in MENGEN" :key="m" :value="m">{{ m }}</option>
      </select>
    </div>
    <button
      v-if="!(offen && istFirma)"
      type="button"
      class="laccico-plus"
      :disabled="sendet"
      :aria-label="offen && auswahl ? text.mehr : text.kaufen"
      :title="offen && !auswahl ? text.erstLaenge : undefined"
      data-testid="laccico-karten-plus"
      @mouseenter="plusHover"
      @click.prevent.stop="plusKlick"
    >
      <SfLoaderCircular v-if="sendet" size="sm" />
      <SfIconAdd v-else />
    </button>
    <!-- Zettel N 03.12.2026: zugeklappt steht die Menge im Warenkorb (alle Längen dieses Artikels) neben dem „+“ -->
    <span v-if="!offen && imKorbArtikel && !istHaendler" class="laccico-karten-korbmenge" :aria-label="text.imKorb" data-testid="laccico-karte-korbmenge">
      {{ imKorbArtikel }}
    </span>
    <div v-if="offen && istFirma" class="laccico-kartenkauf-wahl">
      <!-- Menge per Auswahl, ohne Tastatur (N 22.11.2026); 25/50/100 = Händlerstaffeln -->
      <select v-model.number="menge" class="laccico-kartenkauf-menge" :aria-label="text.menge" data-testid="laccico-karte-menge" @change="auswahlFertig">
        <option v-for="m in MENGEN" :key="m" :value="m">{{ m }}</option>
      </select>
      <UiButton
        size="sm"
        class="laccico-kartenkauf-knopf"
        :disabled="!auswahl || sendet"
        :aria-label="knopfText"
        :title="knopfText"
        data-testid="laccico-karte-warenkorb"
        @click="inWarenkorb"
      >
        <SfLoaderCircular v-if="sendet" size="sm" />
        <SfIconShoppingCart v-else size="sm" />
      </UiButton>
      <button type="button" class="laccico-kartenkauf-zu" :aria-label="text.schliessen" data-testid="laccico-karte-zu" @click="emit('schliessen')">
        <SfIconClose size="sm" />
      </button>
    </div>
    <!-- Zettel N 27.11.2026: Hinweis liegt über dem Kachelbild (Zeile springt nicht), mit × wegklickbar, sonst bis Länge oder Menge geändert wird -->
    <div v-if="vorrat !== null" class="laccico-kartenkauf-vorrat" role="status" data-testid="laccico-karte-vorrat">
      <button type="button" class="laccico-kartenkauf-vorrat-zu" :aria-label="vorratText.schliessen" @click="vorrat = null">×</button>
      <p>{{ vorrat > 0 ? vorratText.nurVorrat.replace('{n}', String(vorrat)) : vorratText.keinVorrat }}</p>
      <UiButton v-if="vorrat > 0" size="sm" class="laccico-vorrat-kaufen" data-testid="laccico-karte-vorrat-kaufen" @click="vorratInWarenkorb">
        {{ vorratText.vorratKaufen.replace('{n}', String(vorrat)) }}
      </UiButton>
      <NuxtLink :to="localePath('/haendler')">{{ vorratText.zuHaendler }}</NuxtLink>
    </div>
    <NuxtLink v-if="fehler" :to="weiter" class="laccico-kartenkauf-fehler">{{ text.optionen }}</NuxtLink>
  </div>
</template>

<script setup lang="ts">
import { SfIconAdd, SfIconClose, SfIconRemove, SfIconShoppingCart, SfLoaderCircular } from '@storefront-ui/vue';
import { cartGetters } from '@plentymarkets/shop-api';
import type { Product } from '@plentymarkets/shop-api';
import { laccicoLaengenAus } from '../utils/laccicoLaenge';
import { productGetters } from '@plentymarkets/shop-api';
import {
  laccicoListenPreis,
  laccicoStaffelAus,
  laccicoZeileAusProdukt,
  useLaccicoHaendler,
  useLaccicoHaendlerListe,
} from '../utils/laccicoHaendlerListe';
import { useLaccicoHaendlerTexte } from '../utils/laccicoHaendlerTexte';
import { laccicoKartenPreis } from '../utils/laccicoKarte';
import { laccicoVorratPruefen, laccicoVorratTexte } from '../utils/laccicoVorrat';
import type { LaccicoLaengenOption } from '../utils/laccicoLaenge';
import type { LaccicoKartenWahl, LaccicoListenStaffel, LaccicoShopStaffel } from '../utils/types';

/** Länge, Menge und Warenkorb direkt auf der Kategoriekachel (N 19.11.2026). */
const props = defineProps<{ itemId: number | string; weiter: string; offen: boolean }>();
/** Händler: gewählte Menge und Preis je Paar der gewählten Länge an die Kachel melden (N 23.11.2026) */
const emit = defineEmits<{ wahl: [LaccicoKartenWahl]; oeffnen: []; schliessen: [] }>();
const { data: warenkorb, addToCart, setCartItemQuantity, deleteCartItem } = useCart();
const { send } = useNotification();
const { locale } = useI18n();
const localePath = useLocalePath();
const { gewaehlt } = useLaccicoLaenge();
const { istHaendler, istFirma } = useLaccicoHaendler();
const { hinzufuegen: aufHaendlerListe } = useLaccicoHaendlerListe();
const haendlerText = useLaccicoHaendlerTexte();

const TEXTE = {
  de: { laenge: 'Länge', waehlen: 'Länge', ausverkauft: 'nicht lieferbar', menge: 'Menge', kaufen: 'In den Warenkorb', optionen: 'Optionen anzeigen', danke: 'In den Warenkorb gelegt', schliessen: 'Schließen', mehr: '1 Paar mehr in den Warenkorb', weniger: '1 Paar weniger', imKorb: 'Paar im Warenkorb', erstLaenge: 'Bitte zuerst die Länge wählen', plusEins: '1 Paar mehr im Warenkorb (jetzt {n})', minusEins: '1 Paar weniger im Warenkorb (jetzt {n})', entfernt: 'Aus dem Warenkorb entfernt' },
  en: { laenge: 'Length', waehlen: 'Length', ausverkauft: 'unavailable', menge: 'Quantity', kaufen: 'Add to cart', optionen: 'Show options', danke: 'Added to cart', schliessen: 'Close', mehr: 'Add 1 pair to cart', weniger: '1 pair less', imKorb: 'pairs in cart', erstLaenge: 'Please choose the length first', plusEins: '1 more pair in your cart (now {n})', minusEins: '1 pair fewer in your cart (now {n})', entfernt: 'Removed from cart' },
  fr: { laenge: 'Longueur', waehlen: 'Longueur', ausverkauft: 'indisponible', menge: 'Quantité', kaufen: 'Ajouter au panier', optionen: 'Voir les options', danke: 'Ajouté au panier', schliessen: 'Fermer', mehr: 'Ajouter 1 paire au panier', weniger: '1 paire en moins', imKorb: 'paires dans le panier', erstLaenge: 'Veuillez d’abord choisir la longueur', plusEins: '1 paire de plus dans le panier (maintenant {n})', minusEins: '1 paire de moins dans le panier (maintenant {n})', entfernt: 'Retiré du panier' },
} as const;
const vorratText = computed(() => laccicoVorratTexte(locale.value));
const text = computed(() => TEXTE[(locale.value as keyof typeof TEXTE) in TEXTE ? (locale.value as keyof typeof TEXTE) : 'de']);
const knopfText = computed(() => (istHaendler.value ? haendlerText.value.aufListe : text.value.kaufen));

/** Wählbare Mengen auf der Kachel (N 22.11.2026: Auswahl statt Tastatureingabe; Zettel N 27.11.2026: jede Menge 1–100) */
const MENGEN = Array.from({ length: 100 }, (_, i) => i + 1);

const optionen = ref<LaccicoLaengenOption[]>([]);
const geladen = ref(false);
const laedt = ref(false);
const fehler = ref(false);
const auswahl = ref('');
const menge = ref(1);
const sendet = ref(false);
/** Vorrat bei zu wenig Bestand (Hinweis über dem Kachelbild), null = kein Hinweis; weg bei ×, neuer Länge oder Menge */
const vorrat = ref<number | null>(null);
watch([auswahl, menge], () => {
  vorrat.value = null;
});

const laden = async () => {
  if (geladen.value || laedt.value) return;
  laedt.value = true;
  try {
    const antwort = await useSdk().plentysystems.getProduct({ id: String(props.itemId) });
    const liste = laccicoLaengenAus((antwort?.data as { variationAttributeMap?: never })?.variationAttributeMap);
    if (liste === null) fehler.value = true;
    else optionen.value = liste;
    geladen.value = true;
  } catch {
    fehler.value = true;
  } finally {
    laedt.value = false;
  }
};

/** Globale Länge: alle Kacheln laden ihre Längen und stellen die Länge ein (einzeln danach änderbar). */
/** Beim Aufklappen gleich die Längen laden, damit die Auswahl ohne Warten bereitsteht */
watch(
  () => props.offen,
  (auf) => {
    if (auf) {
      laden();
    }
  },
);

watch(
  gewaehlt,
  async (laenge) => {
    // Zettel N 03.12.2026: Länge in der Seitenleiste stellt nur vor, klappt nicht mehr alle Kacheln auf; „Zurücksetzen“ leert die Wahl
    if (!laenge) {
      auswahl.value = '';
      return;
    }
    await laden();
    const treffer = optionen.value.find((o) => o.laenge === laenge && (o.verkaeuflich || istHaendler.value));
    auswahl.value = treffer ? String(treffer.variationId) : '';
  },
  { immediate: import.meta.client },
);

/**
 * Preis der gewählten Länge (je Variante einmal geladen): Händler bekommen den Staffelpreis für die Menge,
 * Endkunden den Preis für 1 Paar mit Streichpreis; den Mengenrabatt rechnet die Kachel (N 24.11.2026).
 */
const preiseJeVariante = new Map<string, { basis: number; durchgestrichen: number; staffel: LaccicoListenStaffel[] }>();
const variantenPreise = async (variationId: string) => {
  const vorhanden = preiseJeVariante.get(variationId);
  if (vorhanden) {
    return vorhanden;
  }
  const antwort = await useSdk().plentysystems.getProduct({ id: String(props.itemId), variationId });
  const produkt = antwort?.data as Product | undefined;
  if (!produkt) {
    return null;
  }
  const karte = laccicoKartenPreis(produkt);
  const preise = {
    basis: karte.preis,
    durchgestrichen: karte.durchgestrichen,
    staffel: laccicoStaffelAus(productGetters.getGraduatedList(produkt) as LaccicoShopStaffel[]),
  };
  preiseJeVariante.set(variationId, preise);
  return preise;
};

watch(
  [auswahl, menge, istHaendler],
  async ([variante, anzahl, haendler]) => {
    const wahl: LaccicoKartenWahl = { menge: Number(anzahl) || 1, preis: null, ...(variante ? { variationId: String(variante) } : {}) };
    if (variante) {
      try {
        const preise = await variantenPreise(variante);
        if (preise && variante === auswahl.value) {
          if (haendler) {
            wahl.preis = laccicoListenPreis({ staffel: preise.staffel, menge: wahl.menge }) ?? preise.basis;
          } else {
            wahl.preis = preise.basis;
            wahl.durchgestrichen = preise.durchgestrichen;
          }
        }
      } catch {
        wahl.preis = null;
      }
    }
    emit('wahl', wahl);
  },
);

/** Händler (Klasse 7): Variante mit Händlerstaffel laden und auf die Bestellliste setzen (N 23.11.2026). */
const aufListe = async () => {
  const antwort = await useSdk().plentysystems.getProduct({ id: String(props.itemId), variationId: auswahl.value });
  const produkt = antwort?.data as Product | undefined;
  if (!produkt) {
    fehler.value = true;
    return;
  }
  aufHaendlerListe(laccicoZeileAusProdukt(produkt, Number(menge.value)));
  send({ message: haendlerText.value.aufListeOk, type: 'positive' });
};

/** Die vorrätige Menge direkt in den Warenkorb (N 27.11.2026) */
const vorratInWarenkorb = async () => {
  if (!auswahl.value || !vorrat.value) {
    return;
  }
  const anzahl = vorrat.value;
  sendet.value = true;
  try {
    if (await addToCart({ productId: Number(auswahl.value), quantity: anzahl })) {
      vorrat.value = null;
      send({ message: text.value.danke, type: 'positive' });
    }
  } finally {
    sendet.value = false;
  }
};

/** Endkunden: Position der gewählten Länge im Warenkorb und ihre Menge (Stepper wie bei Knuspr, N 03.12.2026) */
const position = computed(() =>
  auswahl.value ? cartGetters.getItems(warenkorb.value)?.find((p) => String(p.variationId) === auswahl.value) : undefined,
);
/** Menge dieses Artikels im Warenkorb über alle Längen (Anzeige neben dem „+“ im zugeklappten Zustand) */
const imKorbArtikel = computed(() =>
  (cartGetters.getItems(warenkorb.value) ?? [])
    .filter((p) => String(p.itemId) === String(props.itemId))
    .reduce((summe, p) => summe + cartGetters.getItemQty(p), 0),
);
const imKorb = computed(() => (position.value ? cartGetters.getItemQty(position.value) : 0));
/** Preis auf der Kachel folgt der Menge im Warenkorb (Mengenrabatt) */
watch(imKorb, (n) => {
  if (!istFirma.value) {
    menge.value = Math.max(1, n);
  }
});

/** Menge der gewählten Länge im Warenkorb setzen (0 = Position löschen). */
const korbMengeSetzen = async (neu: number) => {
  const p = position.value;
  if (!p) {
    return;
  }
  if (neu < 1) {
    await deleteCartItem(p);
  } else {
    await setCartItemQuantity({ quantity: neu, cartItemId: p.id, productId: p.variationId });
  }
};

/**
 * Hinweis nach „+“/„−“ an einer Länge, die schon im Warenkorb liegt (N 11.12.2026: am Handy sah man sonst nichts).
 * Ohne Änderung (z. B. Höchstmenge erreicht, eigener Hinweis von useCart) kein Hinweis.
 */
const meldeKorbMenge = (vorher: number, jetzt: number) => {
  if (jetzt === vorher) {
    return;
  }
  const vorlage = jetzt < 1 ? text.value.entfernt : jetzt > vorher ? text.value.plusEins : text.value.minusEins;
  send({ message: vorlage.replace('{n}', String(jetzt)), type: 'positive' });
};

/**
 * „+“: liegt die Länge noch nicht im Warenkorb, kommt die gewählte Menge hinein (zu wenig Bestand: Vorrat-Hinweis),
 * sonst 1 Paar mehr; „−“ nimmt 1 Paar heraus (bei 1 wird die Position gelöscht).
 */
const schritt = async (richtung: 1 | -1) => {
  if (!auswahl.value) {
    return;
  }
  sendet.value = true;
  try {
    if (!position.value) {
      if (richtung > 0) {
        const anzahl = Math.max(1, Number(menge.value) || 1);
        if (await addToCart({ productId: Number(auswahl.value), quantity: anzahl })) {
          send({ message: text.value.danke, type: 'positive' });
        } else if (anzahl > 1) {
          vorrat.value = await laccicoVorratPruefen(auswahl.value, anzahl);
        }
      }
      return;
    }
    const vorher = imKorb.value;
    await korbMengeSetzen(vorher + richtung);
    meldeKorbMenge(vorher, imKorb.value);
  } finally {
    sendet.value = false;
  }
};

/**
 * Aufklappen beim Darüberfahren mit der Maus, Zuklappen beim Verlassen (Zettel N 03.12.2026). Nur auf Geräten mit Maus;
 * am Handy klappt der Klick auf „+“ auf. Solange eine Auswahlliste den Fokus hat, bleibt das Feld offen
 * (die aufgeklappte Liste liegt außerhalb des Bereichs); nach der Wahl wird sie verlassen.
 */
const mitMaus = () => import.meta.client && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const plusHover = () => {
  if (mitMaus() && !props.offen) {
    emit('oeffnen');
  }
};
const listeAktiv = () => document.activeElement instanceof HTMLSelectElement && wurzelEnthaelt(document.activeElement);
const wurzel = useTemplateRef<HTMLElement>('wurzel');
const wurzelEnthaelt = (el: Element) => Boolean(wurzel.value?.contains(el));
/**
 * Zettel N 04.12.2026 (Desktop): offen lassen, bis die Maus die ganze Kachel verlässt, nicht nur das Kauffeld.
 * Nach der Wahl in einer Auswahlliste meldet der Browser manchmal ein Verlassen, obwohl der Zeiger noch über der Kachel steht:
 * darum zusätzlich die Zeigerposition gegen die Kachel prüfen.
 */
const kachel = () => wurzel.value?.closest<HTMLElement>('[data-testid="product-card"]') ?? wurzel.value;
const zeigerRaus = (e: MouseEvent) => {
  if (!mitMaus() || !props.offen || listeAktiv()) {
    return;
  }
  const r = kachel()?.getBoundingClientRect();
  if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
    return;
  }
  emit('schliessen');
};

/**
 * Zettel N 04.12.2026 (Handy): Das aufgeklappte Feld blieb offen, die Menge im Warenkorb war dann nicht als Zahl am „+“ zu sehen.
 * Jetzt klappt es zu bei Tipp außerhalb der Kachel und 4 Sekunden nach der letzten Eingabe, wenn schon etwas im Warenkorb liegt.
 */
const HANDY_ZU_NACH_MS = 4000;
let handyZeit: ReturnType<typeof setTimeout> | undefined;
const handyZuPlanen = () => {
  clearTimeout(handyZeit);
  if (mitMaus() || !props.offen || !imKorb.value) {
    return;
  }
  handyZeit = setTimeout(() => {
    if (props.offen && !listeAktiv() && !sendet.value) {
      emit('schliessen');
    }
  }, HANDY_ZU_NACH_MS);
};
const handyAktion = () => {
  handyZuPlanen();
};
watch([imKorb, () => props.offen], handyZuPlanen);
const tippDraussen = (e: PointerEvent) => {
  if (mitMaus() || !props.offen) {
    return;
  }
  const k = kachel();
  if (k && e.target instanceof Node && !k.contains(e.target)) {
    emit('schliessen');
  }
};
onMounted(() => {
  kachel()?.addEventListener('mouseleave', zeigerRaus);
  document.addEventListener('pointerdown', tippDraussen, true);
});
onBeforeUnmount(() => {
  kachel()?.removeEventListener('mouseleave', zeigerRaus);
  document.removeEventListener('pointerdown', tippDraussen, true);
  clearTimeout(handyZeit);
});
/**
 * Nach einer Wahl in einer Auswahlliste den Fokus lösen. Nicht sofort zuklappen: die aufgeklappte Liste ragt oft über die Kachel,
 * der Zeiger steht nach der Wahl also draußen; zugeklappt wird beim nächsten Verlassen des Bereichs.
 */
const auswahlFertig = (e: Event) => {
  (e.target as HTMLSelectElement).blur();
};

/** Mengenauswahl in der Leiste: vor dem Kauf = Menge für „+“, danach = Menge im Warenkorb. */
const mengeGewaehlt = async (e: Event) => {
  const neu = Number((e.target as HTMLSelectElement).value) || 1;
  auswahlFertig(e);
  if (!position.value) {
    menge.value = neu;
    return;
  }
  sendet.value = true;
  try {
    await korbMengeSetzen(neu);
  } finally {
    sendet.value = false;
  }
};

/** Längenauswahl der Kachel; wird hervorgehoben, wenn „+“ ohne Länge geklickt wird */
const laengeFeld = ref<HTMLSelectElement | null>(null);
const laengeFehlt = ref(false);
watch(auswahl, () => {
  laengeFehlt.value = false;
});

/** Das „+“ am Kachelbild: aufklappen, sonst (Endkunden) 1 Paar dazu, ohne Länge erst die Länge verlangen. */
const plusKlick = async () => {
  if (!props.offen) {
    emit('oeffnen');
    return;
  }
  if (!auswahl.value) {
    laengeFehlt.value = true;
    laengeFeld.value?.focus();
    try {
      laengeFeld.value?.showPicker?.();
    } catch {
      // Browser ohne showPicker für Auswahllisten: Fokus und Markierung genügen
    }
    return;
  }
  await schritt(1);
};

const inWarenkorb = async () => {
  if (!auswahl.value) return;
  sendet.value = true;
  try {
    if (istHaendler.value) {
      await aufListe();
      return;
    }
    const anzahl = Math.max(1, Number(menge.value) || 1);
    const ok = await addToCart({ productId: Number(auswahl.value), quantity: anzahl });
    if (ok) {
      send({ message: text.value.danke, type: 'positive' });
    } else if (anzahl > 1) {
      vorrat.value = await laccicoVorratPruefen(auswahl.value, anzahl);
    }
  } finally {
    sendet.value = false;
  }
};
</script>
