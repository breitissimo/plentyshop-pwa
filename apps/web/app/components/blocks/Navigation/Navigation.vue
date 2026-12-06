<template>
  <!-- LACCICO: Klasse laccico-hauptmenue = ganzes Hauptmenü in Averta Light (N 22.11.2026, wie Ceres) -->
  <div ref="referenceRef" :style="navigationRootStyle" class="relative w-full laccico-hauptmenue">
    <!-- LACCICO (Livegang 8.1, 05.12.2026): Sichtbarkeit per CSS statt v-if; der Server kennt beim ersten Besuch die Breite nicht
         (iPad/Fenster 768-1039 px bekamen die Menüzeile, nach dem Laden fiel sie weg, Seite sprang 121 px, CLS 0,47) -->
    <nav ref="floatingRef" class="hidden @lg:block" @mouseleave="onMouseLeave">
      <ul :class="navigationContainerClasses" :style="navigationContainerStyle" @focusout="onNavBlur">
        <!-- LACCICO: Logo links in der Menüzeile, Menü rechts daneben (wie Ceres) -->
        <li v-if="props.content?.logo?.show" class="flex items-center mr-auto laccico-nav-logo">
          <NuxtLink
            :to="localePath(paths.home)"
            :aria-label="t('common.actions.goToHomepage')"
            class="focus-visible:outline focus-visible:outline-offset focus-visible:rounded-sm"
          >
            <UiLogo />
          </NuxtLink>
        </li>

        <li v-if="categoryTree.length === 0" class="h-10" />

        <li v-for="(menuNode, index) in categoryTree" v-else :key="index" @mouseenter="onMenuEintragEnter($event, menuNode)">
          <NuxtLink
            v-if="menuNode.childCount > 0"
            ref="triggerReference"
            :to="localePath(generateCategoryLink(menuNode))"
            data-testid="category-button"
            :class="categoryButtonClasses"
            :style="categoryButtonStyle"
            tabindex="0"
            aria-haspopup="true"
            :aria-expanded="isOpen && activeNode[0] === menuNode.id ? 'true' : 'false'"
            @touchstart="onTouchStart"
            @mousedown="onMouseDown"
            @click.capture="onCategoryClickCapture($event, menuNode)"
            @keydown.enter="onEnterKey"
            @keydown.space.prevent="openMenuAndFocusFirst(menuNode)"
            @keydown.down.prevent="openMenuAndFocusFirst(menuNode)"
            @keydown.left="focusPreviousCategory(index)"
            @keydown.right="focusNextCategory(index)"
          >
            <span>{{ categoryTreeGetters.getName(menuNode) }}</span>
            <SfIconChevronRight
              aria-hidden="true"
              class="rotate-90 text-neutral-500 group-hover:text-neutral-700 group-active:text-neutral-900"
              :style="categoryButtonStyle"
            />
          </NuxtLink>

          <NuxtLink
            v-else
            ref="triggerReference"
            :to="localePath(generateCategoryLink(menuNode))"
            data-testid="category-button"
            :class="categoryButtonClasses"
            :style="categoryButtonStyle"
            tabindex="0"
            @keydown.left="focusPreviousCategory(index)"
            @keydown.right="focusNextCategory(index)"
          >
            <span>{{ categoryTreeGetters.getName(menuNode) }}</span>
          </NuxtLink>

          <div
            v-if="
              isOpen &&
              activeMenu &&
              activeNode.length === 1 &&
              activeNode[0] === menuNode.id &&
              menuNode.childCount > 0
            "
            :key="activeMenu.id"
            ref="megaMenuReference"
            :style="{ ...style, backgroundColor: resolvedContent.color.backgroundColor || 'white' }"
            :class="[
              'hidden @md:grid gap-x-6 grid-cols-4 shadow-lg p-6 pt-5 left-0 right-0 outline-none z-sticky max-h-[calc(100vh-300px)] overflow-y-auto',
              submenuGridAlignmentClass,
            ]"
            @keydown.esc="focusTrigger(index)"
            @keydown.up="navigateDropdownItems($event, 'up')"
            @keydown.down="navigateDropdownItems($event, 'down')"
            @keydown.tab="handleTabInDropdown($event)"
          >
            <!-- LACCICO: Megamenü mit Bildkacheln (Option megaBilder, Bild aus Plenty-Kategorie) -->
            <LaccicoMegaMenueKacheln v-if="props.content?.megaBilder" :knoten="activeMenu" :link-fuer="generateCategoryLink" />
            <template v-for="node in activeMenu.children" v-else :key="node.id">
              <template v-if="node.childCount === 0">
                <ul>
                  <li>
                    <SfListItem
                      :tag="NuxtLink"
                      size="sm"
                      :href="localePath(generateCategoryLink(node))"
                      :class="['mb-2 nav-hover-bg rounded font-medium typography-text-base', submenuTextAlignmentClass]"
                    >
                      {{ categoryTreeGetters.getName(node) }}
                    </SfListItem>
                  </li>
                </ul>
              </template>
              <div v-else>
                <SfListItem
                  :tag="NuxtLink"
                  size="sm"
                  :href="localePath(generateCategoryLink(node))"
                  :class="[
                    'typography-text-base font-medium text-neutral-900 px-4 py-1.5 nav-hover-bg rounded whitespace-normal break-words',
                    submenuTextAlignmentClass,
                  ]"
                >
                  {{ categoryTreeGetters.getName(node) }}
                </SfListItem>
                <ul class="mt-2 mb-3">
                  <li v-for="child in node.children" :key="child.id">
                    <SfListItem
                      v-if="categoryTreeGetters.getName(child)"
                      :tag="NuxtLink"
                      size="sm"
                      :href="localePath(generateCategoryLink(child))"
                      :class="['typography-text-sm py-1.5 nav-hover-bg rounded', submenuTextAlignmentClass]"
                    >
                      {{ categoryTreeGetters.getName(child) }}
                    </SfListItem>
                  </li>
                </ul>
              </div>
            </template>
          </div>

          <!-- LACCICO: Menüpunkte ohne Unterkategorien zeigen beim Überfahren ihr Bannerbild (N 22.11.2026) -->
          <div
            v-if="
              isOpen && activeNode.length === 1 && activeNode[0] === menuNode.id && laccicoBannerVon(menuNode)
            "
            :key="'banner-' + menuNode.id"
            :style="{ ...style, backgroundColor: resolvedContent.color.backgroundColor || 'white' }"
            class="hidden @md:block shadow-lg p-6 pt-5 left-0 right-0 outline-none z-sticky"
            @keydown.esc="focusTrigger(index)"
          >
            <!-- Fläche über die ganze Breite wie die übrigen Menüs, Bild direkt unter dem Menüpunkt (N 22.11.2026) -->
            <div class="w-fit" :style="{ marginLeft: laccicoBannerAbstand(menuNode) + 'px' }">
              <LaccicoMegaMenueBanner
                :bild="laccicoBannerVon(menuNode)"
                :name="categoryTreeGetters.getName(menuNode)"
                :link="localePath(generateCategoryLink(menuNode))"
                :serien="laccicoStilSerienVon(menuNode)"
              />
            </div>
          </div>
        </li>
        <!-- LACCICO: Händler sehen „Versandkosten“ im Hauptmenü, Ziel ist die Versandfrage der Händlerseite (Zettel N 24.11.2026) -->
        <li v-if="istHaendler && categoryTree.length > 0">
          <NuxtLink
            :to="haendlerVersandLink"
            data-testid="laccico-menue-versand"
            :class="categoryButtonClasses"
            :style="categoryButtonStyle"
          >
            <span>{{ haendlerText.menueVersand }}</span>
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <!-- LACCICO: Seitenmenü (Handy/Tablet) immer da; geschlossen unsichtbar, geöffnet nur über den Menüknopf, der ab @lg ausgeblendet ist -->
    <div v-if="seitenmenueOffen" class="fixed z-drawer-backdrop inset-0 bg-neutral-500 bg-opacity-50" />
    <SfDrawer
      ref="drawerReference"
      :model-value="seitenmenueOffen"
      @update:model-value="seitenmenueSetzen"
      placement="left"
      class="right-12 max-w-96 bg-white overflow-y-auto z-drawer laccico-hauptmenue"
    >
      <nav>
        <div class="flex items-center justify-between p-4">
          <p class="typography-text-base font-medium">{{ t('common.actions.browseProducts') }}</p>
          <UiButton
            variant="tertiary"
            square
            :aria-label="t('common.navigation.closeMenu')"
            class="ml-2"
            @click="close()"
          >
            <SfIconClose aria-hidden="true" class="text-neutral-500" />
          </UiButton>
        </div>
        <ul v-if="activeMenu" class="mt-2 mb-6">
          <li v-if="activeMenu.id !== 0">
            <SfListItem
              size="lg"
              tag="button"
              type="button"
              class="nav-hover-bg"
              :aria-label="t('common.actions.back') + ' - ' + categoryTreeGetters.getName(activeMenu)"
              @click="goBack()"
            >
              <div class="flex items-center">
                <SfIconArrowBack aria-hidden="true" class="text-neutral-500" />
                <p class="ml-5 font-medium">{{ categoryTreeGetters.getName(activeMenu) }}</p>
              </div>
            </SfListItem>
          </li>
          <template v-for="node in activeMenu.children" :key="node.id">
            <li v-if="node.childCount === 0">
              <SfListItem
                size="lg"
                :tag="NuxtLink"
                :href="localePath(generateCategoryLink(node))"
                class="nav-hover-bg"
                @click="close()"
              >
                <div class="flex items-center">
                  <p class="text-left">{{ categoryTreeGetters.getName(node) }}</p>
                  <SfCounter class="ml-2">{{ categoryTreeGetters.getCount(node) }}</SfCounter>
                </div>
              </SfListItem>
            </li>
            <li v-else>
              <div class="flex items-center nav-hover-bg">
                <NuxtLink
                  class="flex-1 m-0 px-4 py-3 text-left"
                  :to="localePath(generateCategoryLink(node))"
                  @click="close()"
                >
                  <div class="flex items-center">
                    <p class="text-left typography-text-lg">{{ categoryTreeGetters.getName(node) }}</p>
                    <SfCounter class="ml-2">{{ categoryTreeGetters.getCount(node) }}</SfCounter>
                  </div>
                </NuxtLink>
                <button
                  type="button"
                  class="flex justify-center items-center h-full w-16 px-4"
                  :aria-label="t('common.navigation.showSubcategories') + ' - ' + categoryTreeGetters.getName(node)"
                  @click="goNext(node.id)"
                >
                  <SfIconChevronRight aria-hidden="true" class="text-neutral-500" />
                </button>
              </div>
            </li>
          </template>
          <li v-if="istHaendler && activeMenu.id === 0">
            <SfListItem size="lg" :tag="NuxtLink" :href="haendlerVersandLink" class="nav-hover-bg" @click="close()">
              <p class="text-left">{{ haendlerText.menueVersand }}</p>
            </SfListItem>
          </li>
        </ul>
      </nav>
    </SfDrawer>
  </div>
</template>

<script lang="ts" setup>
import {
  SfIconClose,
  SfDrawer,
  SfListItem,
  SfIconChevronRight,
  SfCounter,
  SfIconArrowBack,
  useTrapFocus,
  useDropdown,
} from '@storefront-ui/vue';
import { unrefElement } from '@vueuse/core';
import { type CategoryTreeItem, categoryTreeGetters } from '@plentymarkets/shop-api';
import {
  LACCICO_HAENDLER_VERSAND_ANKER,
  laccicoMenueFuerKunde,
  useLaccicoHaendler,
} from '~~/modules/laccico/runtime/utils/laccicoHaendlerListe';
import { useLaccicoHaendlerTexte } from '~~/modules/laccico/runtime/utils/laccicoHaendlerTexte';
import type { NavigationBlockProps } from './types';
import LaccicoMegaMenueKacheln from '~~/modules/laccico/runtime/components/LaccicoMegaMenueKacheln.vue';
import LaccicoMegaMenueBanner from '~~/modules/laccico/runtime/components/LaccicoMegaMenueBanner.vue';
import { megamenueBanner } from '~~/modules/laccico/runtime/utils/megamenueBilder';
import {
  LACCICO_SERIENBILDER,
  LACCICO_SERIEN_KUERZEL,
  LACCICO_STIL_SERIEN,
  laccicoStilBreite,
} from '~~/modules/laccico/runtime/utils/laccicoSerienbilder';
import type { LaccicoStilSerie } from '~~/modules/laccico/runtime/utils/types';

const props = withDefaults(defineProps<NavigationBlockProps>(), {
  categories: () => [],
  content: () => ({
    layout: {
      paddingTop: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      paddingRight: 0,
    },
    text: {
      textAlignment: 'left',
    },
    color: {
      backgroundColor: '',
      textColor: '',
      hoverBackgroundColor: '',
    },
  }),
});
const NuxtLink = resolveComponent('NuxtLink');

const viewport = useViewport();
const localePath = useLocalizedPath();
const { buildCategoryMenuLink } = useLocalization();
const router = useRouter();
const { close, open, isOpen, activeNode, category, setCategory } = useMegaMenu();
const { data: fetchedCategoryTree, getCategoryTree } = useCategoryTree();

const { referenceRef, floatingRef, style } = useDropdown({
  isOpen,
  onClose: close,
  placement: 'bottom-start',
  middleware: [],
});

const isUsingTouch = ref(false);
const lastTouchTime = ref(0);
// LACCICO: Händler (Klasse 7) sehen im Menü nur Farbwelten und Form & Durchmesser (N 23.11.2026)
const { istHaendler } = useLaccicoHaendler();
const haendlerText = useLaccicoHaendlerTexte();
const haendlerVersandLink = computed(() => `${localePath('/haendler')}#${LACCICO_HAENDLER_VERSAND_ANKER}`);
const menueBaum = (categories: CategoryTreeItem[]) => laccicoMenueFuerKunde(categoryTreeGetters.getTree(categories), istHaendler.value);
const categoryTree = ref(menueBaum(props.categories));
const drawerReference = ref();
const megaMenuReference = ref();
const triggerReference = ref();
const tappedCategoryId = ref<number | null>(null);
const TOUCH_DETECTION_THRESHOLD = 500;
const categoryButtonClasses =
  'inline-flex items-center justify-center gap-2 font-medium text-base rounded-md py-2 px-4 group mr-2 nav-hover-bg active:!bg-neutral-300';
let removeHook: () => void;

// LACCICO (Fehler 06.12.2026): isOpen schaltet auch das Desktop-Aufklappmenü (Hover). Seit das Seitenmenü immer
// eingebaut ist, öffnete der Hover am Desktop zusätzlich Seitenmenü + Schleier → mouseleave → zu → Flackern.
// Seitenmenü nur unter @lg; geschlossen beim ersten Bild, also kein Seitensprung (CLS) durch die Breitenprüfung.
const seitenmenueOffen = computed(() => isOpen.value && viewport.isLessThan('lg'));
const seitenmenueSetzen = (offen: boolean) => {
  if (!offen) {
    close();
  }
};

const trapFocusOptions = {
  activeState: seitenmenueOffen,
  arrowKeysUpDown: false,
  initialFocus: false,
} as const;

const resolvedContent = computed(() => ({
  layout: {
    paddingTop: props.content?.layout?.paddingTop ?? 0,
    paddingBottom: props.content?.layout?.paddingBottom ?? 0,
    paddingLeft: props.content?.layout?.paddingLeft ?? 0,
    paddingRight: props.content?.layout?.paddingRight ?? 0,
  },
  text: {
    textAlignment: props.content?.text?.textAlignment ?? 'left',
  },
  color: {
    backgroundColor: props.content?.color?.backgroundColor ?? '',
    textColor: props.content?.color?.textColor ?? '',
    hoverBackgroundColor: props.content?.color?.hoverBackgroundColor ?? '',
  },
}));

const navigationRootStyle = computed(() => ({
  '--nav-hover-bg': resolvedContent.value.color.hoverBackgroundColor || undefined,
  '--nav-border-color': resolvedContent.value.color.textColor
    ? `color-mix(in srgb, ${resolvedContent.value.color.textColor} 15%, transparent)`
    : undefined,
}));

const navigationContainerClasses = computed(() => {
  switch (resolvedContent.value.text.textAlignment) {
    case 'center':
      return 'flex flex-wrap justify-center border-b nav-border border-b-solid';
    case 'right':
      return 'flex flex-wrap justify-end border-b nav-border border-b-solid';
    default:
      return 'flex flex-wrap justify-start border-b nav-border border-b-solid';
  }
});

const navigationContainerStyle = computed(() => ({
  backgroundColor: resolvedContent.value.color.backgroundColor || 'transparent',
  color: resolvedContent.value.color.textColor || undefined,
  paddingTop: `${resolvedContent.value.layout.paddingTop}px`,
  paddingBottom: `${resolvedContent.value.layout.paddingBottom}px`,
  paddingLeft: `${resolvedContent.value.layout.paddingLeft}px`,
  paddingRight: `${resolvedContent.value.layout.paddingRight}px`,
}));

const categoryButtonStyle = computed(() => ({
  color: resolvedContent.value.color.textColor || undefined,
}));

const submenuTextAlignmentClass = computed(() => {
  switch (resolvedContent.value.text.textAlignment) {
    case 'center':
      return 'text-center';
    case 'right':
      return 'text-right';
    default:
      return 'text-left';
  }
});

const submenuGridAlignmentClass = computed(() => {
  switch (resolvedContent.value.text.textAlignment) {
    case 'center':
      return 'justify-items-center';
    case 'right':
      return 'justify-items-end';
    default:
      return 'justify-items-start';
  }
});

const activeMenu = computed(() => (category.value ? findNode(activeNode.value, category.value) : null));

const findNode = (keys: number[], node: CategoryTreeItem): CategoryTreeItem => {
  if (keys.length > 1) {
    const [currentKey, ...restKeys] = keys;
    return findNode(restKeys, node.children?.find((child) => child.id === currentKey) || node);
  } else {
    return node.children?.find((child) => child.id === keys[0]) || node;
  }
};

/** LACCICO: Kategorie 63 ist die Startseite (wie in Ceres), der Menüpunkt führt dorthin statt auf eine leere Kategorieseite */
const LACCICO_STARTSEITE_KATEGORIE = 63;

const generateCategoryLink = (category: CategoryTreeItem) => {
  if (category.id === LACCICO_STARTSEITE_KATEGORIE) return paths.home;
  return buildCategoryMenuLink(category, categoryTree.value);
};

const goBack = () => {
  activeNode.value = activeNode.value.slice(0, -1);
};

const goNext = (key: number) => {
  activeNode.value = [...activeNode.value, key];
};

const focusTrigger = (index: number) => {
  unrefElement(triggerReference.value[index])?.focus();
};

const focusNextCategory = (currentIndex: number) => {
  const nextIndex = (currentIndex + 1) % categoryTree.value.length;
  focusTrigger(nextIndex);
};

const focusPreviousCategory = (currentIndex: number) => {
  const prevIndex = currentIndex === 0 ? categoryTree.value.length - 1 : currentIndex - 1;
  focusTrigger(prevIndex);
};

const openMenuAndFocusFirst = (menuNode: CategoryTreeItem) => {
  if (menuNode.childCount > 0) {
    onCategoryMouseEnter(menuNode);
    nextTick(() => {
      const firstLink = megaMenuReference.value?.[0]?.querySelector('a');
      firstLink?.focus();
    });
  }
};

const onEnterKey = () => {
  close();
  tappedCategoryId.value = null;
};

const navigateDropdownItems = (event: KeyboardEvent, direction: 'up' | 'down') => {
  event.preventDefault();
  const dropdown = megaMenuReference.value?.[0];
  if (!dropdown) return;

  const focusableItems = Array.from(dropdown.querySelectorAll('a')) as HTMLElement[];
  const currentIndex = focusableItems.indexOf(document.activeElement as HTMLElement);

  const downIndex = currentIndex < focusableItems.length - 1 ? currentIndex + 1 : 0;
  const upIndex = currentIndex > 0 ? currentIndex - 1 : focusableItems.length - 1;
  const nextIndex = direction === 'down' ? downIndex : upIndex;

  focusableItems[nextIndex]?.focus();
};

const handleTabInDropdown = (event: KeyboardEvent) => {
  const dropdown = megaMenuReference.value?.[0];
  if (!dropdown) return;

  const focusableItems = Array.from(dropdown.querySelectorAll('a')) as HTMLElement[];
  const currentIndex = focusableItems.indexOf(document.activeElement as HTMLElement);

  event.preventDefault();

  const prevIndex = currentIndex > 0 ? currentIndex - 1 : focusableItems.length - 1;
  const nextFwdIndex = currentIndex < focusableItems.length - 1 ? currentIndex + 1 : 0;
  const nextIndex = event.shiftKey ? prevIndex : nextFwdIndex;

  focusableItems[nextIndex]?.focus();
};

const onNavBlur = (event: FocusEvent) => {
  if (!(event.currentTarget as Element).contains(event.relatedTarget as Element)) {
    close();
    tappedCategoryId.value = null;
  }
};

const onMouseLeave = () => {
  close();
  tappedCategoryId.value = null;
};

/** LACCICO: Bannerbild für Menüpunkte ohne Unterkategorien (nur Desktop-Menü), sonst leer */
const laccicoBannerVon = (menuNode: CategoryTreeItem): string =>
  menuNode.childCount > 0 || !props.content?.megaBilder ? '' : (megamenueBanner[menuNode.id] ?? '');

/** LACCICO: Mitte des überfahrenen Menüpunkts (px ab linkem Rand der Navigation), dort klappt das Banner auf (N 22.11.2026) */
const laccicoBannerMitte = ref(0);
/** LACCICO: nutzbare Breite der Menüfläche (ohne Innenabstand 2 x 24 px), damit breite Stil-Menüs rechts nicht überstehen */
const laccicoFlaecheBreite = ref(0);

/** Suche einer Kategorie im ganzen Baum (für die Linien unter Form & Durchmesser) */
const laccicoKategorieSuchen = (knoten: CategoryTreeItem[], id: number): CategoryTreeItem | undefined => {
  for (const k of knoten) {
    if (k.id === id) {
      return k;
    }
    const treffer = laccicoKategorieSuchen(k.children ?? [], id);
    if (treffer) {
      return treffer;
    }
  }
  return undefined;
};

/** LACCICO: Serien unter dem Banner einer Stil-Kategorie (Zettel N 04.12.2026), Link direkt auf die Linie unter Form & Durchmesser */
const laccicoStilSerienVon = (menuNode: CategoryTreeItem): LaccicoStilSerie[] =>
  (LACCICO_STIL_SERIEN[menuNode.id] ?? []).flatMap((id) => {
    const linie = laccicoKategorieSuchen(categoryTree.value, id);
    const bild = LACCICO_SERIENBILDER[id];
    const kuerzel = LACCICO_SERIEN_KUERZEL[id] ?? '';
    if (!linie || !bild) {
      return [];
    }
    return [{ link: localePath(generateCategoryLink(linie)), bild, kuerzel, alt: categoryTreeGetters.getName(linie) + ' ' + kuerzel }];
  });

/** Abstand des Stil-Menüs vom linken Rand der Fläche (Innenabstand 24 px), damit es mittig unter dem Menüpunkt steht, ohne rechts überzustehen */
const laccicoBannerAbstand = (menuNode: CategoryTreeItem): number => {
  const breite = laccicoStilBreite(laccicoStilSerienVon(menuNode).length);
  const links = Math.max(0, Math.round(laccicoBannerMitte.value - breite / 2 - 24));
  return laccicoFlaecheBreite.value > 0 ? Math.min(links, Math.max(0, laccicoFlaecheBreite.value - breite)) : links;
};

const onMenuEintragEnter = (event: MouseEvent, menuNode: CategoryTreeItem) => {
  const eintrag = event.currentTarget as HTMLElement | null;
  const wurzel = referenceRef.value as HTMLElement | null;
  if (eintrag && wurzel) {
    laccicoBannerMitte.value =
      eintrag.getBoundingClientRect().left - wurzel.getBoundingClientRect().left + eintrag.offsetWidth / 2;
    laccicoFlaecheBreite.value = wurzel.offsetWidth - 48;
  }
  onCategoryMouseEnter(menuNode);
};

const onCategoryMouseEnter = (menuNode: CategoryTreeItem) => {
  if (!viewport.isGreaterOrEquals('lg')) return;

  if (menuNode.childCount > 0 || laccicoBannerVon(menuNode)) {
    activeNode.value = [menuNode.id];
    open();
    setCategory([menuNode]);
    return;
  }

  if (category.value !== null) category.value = null;
};

const onTouchStart = () => {
  isUsingTouch.value = true;
  lastTouchTime.value = Date.now();
};

const onMouseDown = () => {
  const timeDiff = Date.now() - lastTouchTime.value;
  if (timeDiff > TOUCH_DETECTION_THRESHOLD) {
    isUsingTouch.value = false;
  }
};

const handleFirstTouch = (menuNode: CategoryTreeItem) => {
  tappedCategoryId.value = menuNode.id;
  onCategoryMouseEnter(menuNode);
};

const onCategoryClickCapture = (event: MouseEvent, menuNode: CategoryTreeItem) => {
  if (isUsingTouch.value && menuNode.childCount > 0 && tappedCategoryId.value !== menuNode.id) {
    event.stopPropagation();
    event.preventDefault();
    handleFirstTouch(menuNode);
    return;
  }

  close();
  tappedCategoryId.value = null;
};

onMounted(() => {
  removeHook = router.afterEach(() => {
    close();
    tappedCategoryId.value = null;
  });
});

onBeforeUnmount(() => removeHook?.());

onNuxtReady(async () => {
  if (props.categories.length > 0) return;
  if (fetchedCategoryTree.value.length === 0) await getCategoryTree();
});

const resolvedCategories = computed(() => (props.categories.length > 0 ? props.categories : fetchedCategoryTree.value));

watch(
  [resolvedCategories, istHaendler],
  ([categories]) => {
    categoryTree.value = menueBaum(categories);
    setCategory(categoryTree.value);
  },
  { immediate: true },
);

watch(isOpen, (isDrawerOpen) => {
  if (isDrawerOpen && !category.value && categoryTree.value.length > 0) {
    setCategory(categoryTree.value);
  }
});

useTrapFocus(drawerReference, trapFocusOptions);
</script>

<style scoped>
.nav-hover-bg:hover {
  background-color: var(--nav-hover-bg);
}
.nav-border {
  border-bottom-color: var(--nav-border-color, rgb(229, 231, 235));
}
</style>
