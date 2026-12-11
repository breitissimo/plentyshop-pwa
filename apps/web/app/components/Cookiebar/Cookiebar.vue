<template>
  <!-- LACCICO 09.12. (N): erst das Bild, die Leiste fliegt bei der ersten Bewegung von rechts herein; kompakte Karte -->
  <Transition
    enter-active-class="transition-transform duration-700 ease-out motion-reduce:transition-none"
    enter-from-class="translate-x-[100vw]"
  >
    <div
      v-if="visible && bereit && !weggeklickt"
      ref="leiste"
      class="z-cookiebar fixed inset-x-2 bottom-[4.4rem] @md:inset-x-0 @md:mx-auto @md:bottom-6 @md:w-full @md:max-w-md max-h-[85vh] overflow-auto p-4 @md:p-5 bg-white rounded-lg border border-neutral-200 shadow-2xl"
      data-testid="cookie-bar"
    >
      <!-- LACCICO: Schließen ohne Auswahl (X oder Klick daneben) = keine Einwilligung, nur Essenzielles -->
      <button
        type="button"
        class="absolute top-2 right-2 p-2 rounded-full text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100"
        :aria-label="t('CookieBar.close')"
        :title="t('CookieBar.close')"
        data-testid="cookie-bar-close"
        @click="wegklicken"
      >
        <SfIconClose size="sm" />
      </button>
      <div v-if="!furtherSettingsOn">
        <!-- cookie info -->
        <div class="font-semibold text-base @md:text-lg mb-1 pr-8">
          {{ t(cookieJson?.barTitle) }}
        </div>
        <!-- LACCICO (N 09.12.): überall fester Schnitt nach „Daten …“, der Rest hinter „Mehr Informationen“ -->
        <div v-if="!textOffen" class="text-sm leading-snug text-neutral-600">
          {{ t('CookieBar.about.short') }}
        </div>
        <div class="text-sm leading-snug text-neutral-600" :class="{ hidden: !textOffen }">
          <i18n-t v-if="cookieJson.barDescription" :keypath="cookieJson.barDescription" scope="global">
            <template #legal
              ><UiLink :tag="NuxtLink" :to="legalDisclosure">{{ t('CookieBar.legalDisclosure') }}</UiLink></template
            >
            <template #policy
              ><UiLink :tag="NuxtLink" :to="privacyPolicy">{{ t('CookieBar.privacyPolicy') }}</UiLink></template
            >
          </i18n-t>
        </div>
        <UiLink tag="button" class="text-sm" @click="textOffen = !textOffen">
          {{ textOffen ? t('CookieBar.Show less') : t('CookieBar.More information') }}
        </UiLink>
        <!-- checkboxes + further settings in one row -->
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3 text-sm">
          <template v-for="(cookieGroup, index) in cookieGroups" :key="index">
            <div v-if="cookieGroup?.cookies?.length" class="flex items-center space-x-2">
              <SfCheckbox
                :id="cookieGroup.name"
                v-model="cookieGroup.accepted"
                :disabled="index === defaults.ESSENTIAL_COOKIES_INDEX"
                @update:model-value="triggerGroupConsent(cookieGroup)"
              />
              <label :for="cookieGroup.name" class="text-gray-800 cursor-pointer peer-disabled:text-disabled-900">
                {{ t(cookieGroup.name) }}
              </label>
            </div>
          </template>
          <UiLink tag="button" class="ml-auto" @click="furtherSettingsOn = true">
            {{ t('CookieBar.Further Settings') }}
          </UiLink>
        </div>
      </div>

    <div v-else class="mt-2 max-h-[50vh] overflow-y-auto">
      <template v-for="(cookieGroup, groupIndex) in cookieGroups" :key="groupIndex">
        <div v-if="cookieGroup?.cookies?.length" class="p-2 mb-2 bg-gray-100">
          <SfCheckbox
            :id="cookieGroup.name"
            v-model="cookieGroup.accepted"
            class="align-text-top"
            :disabled="groupIndex === defaults.ESSENTIAL_COOKIES_INDEX"
            @update:model-value="triggerGroupConsent(cookieGroup)"
          />
          <label
            class="ml-2 cursor-pointer peer-disabled:text-disabled-900 align-text-bottom font-medium"
            :for="cookieGroup.name"
          >
            {{ t(cookieGroup.name) }}
          </label>
          <div class="leading-6 my-2">
            {{ t(cookieGroup.description) }}
          </div>
          <div v-if="Boolean(cookieGroup.showMore)">
            <div v-for="(cookie, cookieIndex) in cookieGroup.cookies" :key="cookieIndex" class="mb-4">
              <div class="flex items-center p-2 mb-1 bg-white">
                <SfCheckbox
                  :id="cookie.name"
                  v-model="cookie.accepted"
                  class="ml-1"
                  :disabled="groupIndex === defaults.ESSENTIAL_COOKIES_INDEX"
                  @update:model-value="triggerCookieConsent(cookieGroup)"
                />
                <label :for="cookie.name" class="ml-2 font-medium cursor-pointer peer-disabled:text-disabled-900">
                  {{ t(cookie.name) }}
                </label>
              </div>
              <div v-for="propKey in Object.keys(cookie)" :key="propKey">
                <div
                  v-if="propKey !== 'name' && propKey !== 'accepted' && propKey !== 'cookieNames'"
                  class="flex p-2 mb-1 bg-white"
                >
                  <div class="w-1/4 break-words mr-2">
                    {{ t(`CookieBar.keys.${propKey}`) }}
                  </div>
                  <div class="w-3/4 break-words">
                    <template v-if="propKey === 'PrivacyPolicy'">
                      <UiLink
                        v-if="(cookie[propKey] as string).startsWith('http')"
                        :tag="NuxtLink"
                        target="_blank"
                        :to="cookie[propKey]"
                        >{{ t('CookieBar.Privacy Settings') }}</UiLink
                      >
                      <UiLink v-else :tag="NuxtLink" :to="privacyPolicy">{{ t('CookieBar.Privacy Settings') }}</UiLink>
                    </template>
                    <template v-else-if="getCookiePropertyValue(cookie, propKey)">
                      {{
                        getCookiePropertyValue(cookie, propKey).startsWith('CookieBar.')
                          ? t(getCookiePropertyValue(cookie, propKey))
                          : getCookiePropertyValue(cookie, propKey)
                      }}
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <UiLink
            tag="button"
            class="text-primary hover:underline"
            @click="cookieGroup.showMore = !cookieGroup.showMore"
          >
            {{ cookieGroup.showMore ? t('CookieBar.Show less') : t('CookieBar.More information') }}
          </UiLink>
        </div>
      </template>
    </div>

    <!-- Actions -->
    <div v-if="furtherSettingsOn" class="my-3 text-center">
      <UiLink tag="button" class="text-sm" @click="furtherSettingsOn = false">
        {{ t('CookieBar.Back') }}
      </UiLink>
    </div>
    <!-- LACCICO (N 11.12.): Anordnung und Farben wie bisher, aber oben links „Auswahl akzeptieren“, unten breit weiß „Alle akzeptieren“ -->
    <div class="grid grid-cols-2 gap-2 mt-4">
      <UiButton
        class="w-full h-10 whitespace-nowrap"
        :aria-disabled="false"
        type="button"
        :aria-label="t('CookieBar.Accept Selection')"
        @click="setConsent()"
      >
        {{ t('CookieBar.Accept Selection') }}
      </UiButton>
      <UiButton
        class="w-full h-10 whitespace-nowrap"
        :aria-disabled="false"
        type="button"
        :aria-label="t('CookieBar.Reject All')"
        @click="setAllCookiesState(false)"
      >
        {{ t('CookieBar.Reject All') }}
      </UiButton>
      <UiButton
        variant="secondary"
        class="w-full h-10 whitespace-nowrap col-span-2"
        :aria-disabled="false"
        type="button"
        :aria-label="t('CookieBar.Accept All')"
        data-testid="cookie-bar-accept-all"
        @click="setAllCookiesState(true)"
      >
        {{ t('CookieBar.Accept All') }}
      </UiButton>
    </div>
    </div>
  </Transition>

  <!-- Button to Open Cookie Tab -->
  <div
    v-if="!visible || weggeklickt"
    class="z-cookiebar h-auto w-12 fixed bottom-[4.3rem] @md:bottom-2 left-2 @xl:left-auto @xl:right-2"
  >
    <SfTooltip :label="t('CookieBar.Cookie Settings')" placement="left">
      <UiButton
        variant="secondary"
        class="!px-3 bg-white"
        :aria-label="t('CookieBar.Cookie Settings')"
        data-testid="cookie-bar-open-btn"
        @click="oeffnen"
      >
        <SfIconBase viewBox="0 0 24 24" size="base" class="fill-none">
          <path
            d="M9 16h.01M12 11h.01M7 10h.01M15 16h.01M21 12a9 9 0 1 1-9-9c0 2.761 1.79 5 4 5 0 2.21 2.239 4 5 4z"
            :style="{ stroke: 'rgb(var(--colors-2-primary-500) / 1)' }"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </SfIconBase>
      </UiButton>
    </SfTooltip>
  </div>
</template>

<script setup lang="ts">
import { SfCheckbox, SfIconBase, SfIconClose, SfTooltip } from '@storefront-ui/vue';
import type { Cookie, CookieGroup } from '@plentymarkets/shop-core';
const {
  cookieGroups,
  data: cookieJson,
  visible,
  setConsent,
  setAllCookiesState,
  changeVisibilityState,
} = useCookieBar();
const NuxtLink = resolveComponent('NuxtLink');
const localePath = useLocalizedPath();
const furtherSettingsOn = ref(false);
const textOffen = ref(false);

/**
 * LACCICO: Die Leiste erscheint erst nach der ersten Bewegung des Besuchers
 * (Scrollen, Tippen, Klicken, Taste), damit er zuerst das Bild sieht.
 * Bis zur Zustimmung lädt nichts Zustimmungspflichtiges, daran ändert das nichts.
 */
const bereit = ref(false);
const BEWEGUNGEN = ['scroll', 'pointerdown', 'touchstart', 'keydown', 'wheel'] as const;

/**
 * LACCICO: Schließen ohne Auswahl (X, Klick oder Tippen daneben). Es wird nichts eingewilligt,
 * nur Essenzielles läuft; die Seite bleibt voll nutzbar. Gilt für diese Sitzung (sessionStorage),
 * danach erscheint die Leiste wieder. Über den runden Cookie-Knopf jederzeit wieder zu öffnen.
 */
const WEGGEKLICKT_SCHLUESSEL = 'laccico-cookieleiste-zu';
const weggeklickt = ref(false);
const leiste = ref<HTMLElement | null>(null);

const klickDaneben = (ereignis: MouseEvent) => {
  if (leiste.value && !leiste.value.contains(ereignis.target as Node)) {
    wegklicken();
  }
};
const wegklicken = () => {
  weggeklickt.value = true;
  sessionStorage.setItem(WEGGEKLICKT_SCHLUESSEL, '1');
  document.removeEventListener('click', klickDaneben, true);
};
const oeffnen = () => {
  if (weggeklickt.value) {
    weggeklickt.value = false;
    sessionStorage.removeItem(WEGGEKLICKT_SCHLUESSEL);
    setTimeout(() => document.addEventListener('click', klickDaneben, true), 0);
    return;
  }
  changeVisibilityState();
};

const zeigen = () => {
  bereit.value = true;
  BEWEGUNGEN.forEach((ereignis) => window.removeEventListener(ereignis, zeigen));
  // Erst nach dem Hereinfliegen auf Klicks daneben achten, sonst schließt der erste Tipp die Leiste gleich wieder.
  setTimeout(() => {
    if (visible.value && !weggeklickt.value) {
      document.addEventListener('click', klickDaneben, true);
    }
  }, 600);
};
onMounted(() => {
  weggeklickt.value = sessionStorage.getItem(WEGGEKLICKT_SCHLUESSEL) === '1';
  BEWEGUNGEN.forEach((ereignis) => window.addEventListener(ereignis, zeigen, { passive: true }));
});
onBeforeUnmount(() => {
  BEWEGUNGEN.forEach((ereignis) => window.removeEventListener(ereignis, zeigen));
  document.removeEventListener('click', klickDaneben, true);
});

const privacyPolicy = computed(() => localePath('privacy-policy'));
const legalDisclosure = computed(() => localePath('legal-disclosure'));

const triggerCookieConsent = (group: CookieGroup) => {
  group.accepted = group.cookies.some((cookie: Cookie) => cookie.accepted);
};

const triggerGroupConsent = (group: CookieGroup) => {
  group.cookies.forEach((cookie: Cookie) => {
    cookie.accepted = group.accepted;
  });
};

const getCookiePropertyValue = (cookie: Cookie, propertyKey: string) => {
  return cookie[propertyKey as keyof Cookie]?.toString() || '';
};
</script>
