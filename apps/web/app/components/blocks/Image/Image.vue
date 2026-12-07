<template>
  <div class="relative w-full flex justify-center" :style="wrapperStyle" data-testid="image-block">
    <component
      :is="linkTag"
      v-if="hasImage"
      :to="linkTarget"
      :aria-label="ariaLabel"
      :class="{ 'absolute inset-0': linkTarget }"
      v-bind="isExternalLink(linkTarget) ? { target: '_blank', rel: 'noopener noreferrer' } : {}"
      data-testid="image-link"
    >
      <NuxtImg
        :src="breakpointConfig.url"
        :alt="props.content.image.alt"
        class="absolute inset-0 w-full h-full"
        :class="props.content.image.fillMode === 'fit' ? 'object-contain' : 'object-cover'"
        :style="{
          display: 'block',
          filter:
            props.content.image.brightness !== null && props.content.image.brightness !== undefined
              ? `brightness(${props.content.image.brightness})`
              : '',
          ...imageInlineStyle,
        }"
        :width="breakpointConfig.dimensions.width"
        :height="breakpointConfig.dimensions.height"
        :loading="ladeArt"
        :fetchpriority="istErstesBild ? 'high' : undefined"
        data-testid="image-block-image"
      />
    </component>

    <div
      class="absolute inset-0 px-4 flex flex-col"
      :class="[overlayAlignClasses, { 'pointer-events-none': linkTarget }]"
      data-testid="image-overlay-wrapper"
    >
      <div :class="{ 'pointer-events-auto': linkTarget }">
        <TextContent v-bind="textContentProps" :test-id="'image-overlay'" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ImageProps, ImageContent, BreakpointEntry } from './types';

const viewport = useViewport();
const NuxtLink = resolveComponent('NuxtLink');
const localePath = useLocalizedPath();
const { getBlockDepth } = useBlockManager();

const props = defineProps<ImageProps>();

const hasImage = computed(() => !!props.content?.image);
// LACCICO (Livegang 8.1/8.2, 05.12.2026): Bilder in den ersten zwei Seitenblöcken (sichtbarer Bereich, z. B. Kopfzeile + Banner
// der Infoseiten) sofort laden, das Bild im ersten Block mit hoher Priorität; alle weiteren erst beim Scrollen.
// Das Karussell gibt die Ladeart je Folie vor (Folie 2 ff. lazy).
const istErstesBild = computed(() => (props.index ?? 0) === 0 && (props.slideIndex ?? 0) === 0);
const ladeArt = computed(() => props.lazyLoading ?? ((props.index ?? 0) < 2 ? 'eager' : 'lazy'));
// LACCICO (Ladezeit 07.12.2026): Bilder in Spalten (Kacheln wie „Schnürsenkel für Sneaker“) sind am Rechner nur etwa
// 755 px breit; dort die Tablet-Fassung (1024 px) statt der Rechner-Fassung (bis 1600 px) laden, spart rund 40 %.
// Alle Spalten-Bilder liegen in Rastern mit 2–4 Spalten. Karussell-Folien (slideIndex gesetzt) sind volle Breite und bleiben groß.
const depth = getBlockDepth(props.meta.uuid);
const inSpalte = depth > 0 && props.slideIndex === undefined;
const rechnerBild = (bild: ImageContent['image'] | undefined, gross: string | undefined) =>
  inSpalte && bild?.tablet ? bild.tablet : gross;

// LACCICO (Ladezeit 07.12.2026): Das erste Bild der Seite stand in der Messung erst an Stelle 91–175 der Anfragen,
// hinter den vorab geladenen Programmdateien. Darum ganz oben im <head> ein Vorlade-Hinweis je Bildschirmbreite
// (Grenzen wie nuxt.config › viewport: md 768, lg 1040, 4xl 1920), damit der Browser das Bild zuerst holt.
if (istErstesBild.value && ladeArt.value === 'eager') {
  const bild = props.content?.image;
  const vorladen = [
    { href: bild?.mobile, media: '(max-width: 767.98px)' },
    { href: bild?.tablet, media: '(min-width: 768px) and (max-width: 1039.98px)' },
    { href: rechnerBild(bild, bild?.desktop), media: '(min-width: 1040px) and (max-width: 1919.98px)' },
    { href: rechnerBild(bild, bild?.wideScreen), media: '(min-width: 1920px)' },
  ].filter((eintrag) => !!eintrag.href);
  useHead({
    link: vorladen.map((eintrag) => ({
      key: `laccico-erstes-bild-${eintrag.media}`,
      rel: 'preload',
      as: 'image',
      href: eintrag.href,
      media: eintrag.media,
      fetchpriority: 'high',
      tagPriority: 'critical',
    })),
  });
}
const isExternalLink = (link: string | undefined) => !!link && /^(https?:)?\/\//.test(link);
const linkTarget = computed(() => {
  const target = props.content?.image?.linktarget?.trim();
  if (!target) return undefined;
  return isExternalLink(target) ? target : localePath(target);
});
const linkTag = computed(() => (linkTarget.value ? NuxtLink : 'div'));
const ariaLabel = computed(() => props.content?.image?.alt || 'Image link');

const textContentProps = computed(() =>
  mapToTextContentProps({
    htmlDescription: props.content?.text.textOverlay,
    color: props.content?.text.textOverlayColor || '#000',
    textAlignment: props.content?.text.textOverlayAlignX ?? 'center',
    buttonLabel: props.content?.button.label,
    buttonLink: props.content?.button.link,
    buttonVariant: props.content?.button.variant,
    buttonAlignment: props.content?.button.alignment,
  }),
);

const breakpointConfig = computed(() => {
  const image = props.content?.image;

  const configs: Record<string, BreakpointEntry> = {
    '4xl': {
      aspectRatio: image?.aspectRatio || '16 / 9',
      url: rechnerBild(image, image?.wideScreen),
      dimensions: { width: 696, height: 392 },
    },
    lg: {
      aspectRatio: image?.aspectRatio || '16 / 9',
      url: rechnerBild(image, image?.desktop),
      dimensions: { width: 712, height: 474 },
    },
    md: {
      aspectRatio: image?.aspectRatio || '4 / 3',
      url: image?.tablet,
      dimensions: { width: 757, height: 483 },
    },
    fallback: {
      aspectRatio: image?.aspectRatio || '1 / 1',
      url: image?.mobile,
      dimensions: { width: 320, height: 320 },
    },
  };

  return (configs[viewport.breakpoint.value] ?? configs['fallback']) as BreakpointEntry;
});

const wrapperStyle = computed(() => {
  // LACCICO: in Spalten nur dann feste Höhe, wenn kein festes Seitenverhältnis (z. B. „3 / 4“) gesetzt ist
  const festesVerhaeltnis = props.content?.image?.aspectRatio;
  if (depth > 0 && (!festesVerhaeltnis || festesVerhaeltnis === 'auto')) {
    return {
      position: 'relative' as const,
      height: '24rem',
    };
  }

  return {
    aspectRatio: breakpointConfig.value.aspectRatio,
    position: 'relative' as const,
  };
});

const overlayAlignClasses = computed(() => {
  const alignY = props.content?.text.textOverlayAlignY;

  if (alignY === 'top') return ['justify-start'];
  if (alignY === 'bottom') return ['justify-end'];
  return ['justify-center'];
});

const imageInlineStyle = computed(() => {
  const layout = props.content.layout ?? {};
  return {
    paddingTop: `${layout.paddingTop ?? 0}px`,
    paddingBottom: `${layout.paddingBottom ?? 0}px`,
    paddingLeft: `${layout.paddingLeft ?? 0}px`,
    paddingRight: `${layout.paddingRight ?? 0}px`,
    backgroundColor: layout.backgroundColor ?? 'transparent',
  };
});
</script>
