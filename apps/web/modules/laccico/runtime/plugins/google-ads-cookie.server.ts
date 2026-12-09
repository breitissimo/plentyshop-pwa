/**
 * LACCICO (N 09.12.2026): Einträge der Gruppe Marketing in der Cookie-Leiste.
 * - Google Analytics: Angaben des Moduls @plentymarkets/shop-module-gtag berichtigt
 *   (Lebensdauer „Session“ war falsch, _ga hält 2 Jahre; deutscher Text, Anbieter in der EU).
 * - Google Ads: eigener Eintrag, damit Besucher sehen und einzeln wählen können, was läuft.
 *   `google-ads.client.ts` sendet nur, wenn Google Ads UND Google Analytics erlaubt sind
 *   (gtag.js lädt das Analytics-Modul).
 */
import type { CookieGroup } from '@plentymarkets/shop-core';

const MARKETING ='CookieBar.marketing.label';
const GOOGLE_ANALYTICS_COOKIE = 'CookieBar.moduleGoogleAnalytics.googleAnalytics';
const GOOGLE_ADS_COOKIE = 'CookieBar.laccicoGoogleAds.name';

export default defineNuxtPlugin({
  parallel: true,
  setup() {
    const analytics = {
      name: GOOGLE_ANALYTICS_COOKIE,
      Provider: 'CookieBar.laccicoGoogleAnalytics.provider',
      Status: 'CookieBar.laccicoGoogleAnalytics.status',
      PrivacyPolicy: 'https://policies.google.com/privacy',
      Lifespan: 'CookieBar.laccicoGoogleAnalytics.lifespan',
      cookieNames: ['/^_ga/', '_ga', '_gid', '_gat'],
      accepted: false,
    };
    const ads = {
      name: GOOGLE_ADS_COOKIE,
      Provider: 'CookieBar.laccicoGoogleAds.provider',
      Status: 'CookieBar.laccicoGoogleAds.status',
      PrivacyPolicy: 'https://policies.google.com/privacy',
      Lifespan: 'CookieBar.laccicoGoogleAds.lifespan',
      cookieNames: ['/^_gcl/', '_gcl_au'],
      accepted: false,
    };

    // Hat das Analytics-Modul seinen Eintrag schon angelegt, nur die Angaben berichtigen;
    // sonst zuerst unseren anlegen (das Modul überspringt dann seinen, gleicher Name).
    const gruppen = (useRuntimeConfig().public.cookieGroups as unknown as { groups?: CookieGroup[] } | undefined)?.groups;
    const gruppe = gruppen?.find((eintrag) => eintrag.name === MARKETING);
    const vorhanden = gruppe?.cookies?.find((cookie) => cookie.name === GOOGLE_ANALYTICS_COOKIE);
    if (vorhanden) {
      Object.assign(vorhanden, { ...analytics, accepted: vorhanden.accepted });
    }

    const { add } = useRegisterCookie();
    add(analytics, MARKETING);
    add(ads, MARKETING);
  },
});
