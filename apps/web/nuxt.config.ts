// https://nuxt.com/docs/api/configuration/nuxt-config
import { resolve } from 'node:path';
import { validateApiUrl } from './app/utils/pathHelper';
import { nuxtI18nOptions } from './app/configuration/i18n.config';
import { appConfiguration } from './app/configuration/app.config';
import cookieConfig from './app/configuration/cookie.config';
import { paths } from './app/utils/paths';
import settingsConfig from './app/configuration/settings.config';
import runtimeConfig from './app/configuration/runtime.config';
import featureFlagsConfig from './app/configuration/feature-flags.config';
import { FailOnLargeChunksPlugin, FailOnForbiddenDataInPublicFolderPlugin } from './app/configuration/vite.config';
import { FailOnUnmarkedBlockOverridesPlugin } from './app/configuration/vite.block-overrides';
import { thirdPartyDeps, localPackageDeps } from './app/configuration/optimize-deps.config';

// LACCICO: Google Analytics 4 (Messkennung wie im Ceres-Shop, Tag Manager GTM-T4GVHHB) standardmäßig an; Umgebungsvariablen gehen vor.
process.env.NUXT_PUBLIC_GOOGLE_ANALITICS_TRACKING_ID ??= 'G-RW7ZMX63D3';
process.env.NUXT_PUBLIC_ENABLE_GOOGLE_ANALITICS ??= 'true';
process.env.NUXT_PUBLIC_SEND_GROSS_PRICES_TO_GOOGLE_ANALITICS ??= 'false';
// LACCICO: Plaketten („Neuheit“, „Artikelpaket“) auf Kacheln der Kategorieseiten wie im Ceres-Shop
process.env.USE_TAGS_ON_CATEGORY_PAGE ??= '1';

export default defineNuxtConfig({
  srcDir: 'app/',
  telemetry: false,
  devtools: { enabled: true },
  devServer: { host: 'localhost' },
  css: ['~/assets/richtext.css'],
  typescript: {
    typeCheck: false, // type checking runs via `npm run typecheck`, on build, and in CI (fitness-code-quality)
  },
  app: appConfiguration,
  experimental: {
    asyncContext: true,
  },
  hooks: {
    // LACCICO (Ladezeit 07.12.2026): keine <link rel="prefetch"> für Programmteile anderer Seiten. Die Seite feuerte
    // 69 solcher Anfragen in 5 ms ab, rund 44 lehnte der Server mit 503 ab (Konsolenfehler, Last ohne Nutzen).
    // Was die aktuelle Seite braucht (modulepreload), bleibt unverändert; andere Seiten laden ihre Teile beim Aufruf.
    'build:manifest': (manifest) => {
      for (const eintrag of Object.values(manifest)) {
        eintrag.prefetch = false;
      }
    },
  },
  appConfig: {
    titleSuffix: process.env.NAME || 'PlentyONE Shop',
    fallbackCurrency: 'GBP',
  },
  imports: {
    dirs: ['~/composables', '~/composables/**', '~/utils/**'],
    // Nuxt skips node_modules by default, but extension packages (from any agency) ship runtime components
    // that rely on auto-imports. Re-enable the transform for files matching:
    //   node_modules/[@scope/]<package>/[<one folder, e.g. dist>/]runtime/...
    transform: {
      include: [/node_modules[\\/](?:@[^\\/]+[\\/])?[^\\/]+[\\/](?:[^\\/]+[\\/])?runtime[\\/]/],
    },
  },
  alias: {
    '@workspace': resolve(__dirname, '..', '..'),
  },
  vite: {
    clearScreen: false,
    server: {
      fs: {
        allow: ['../../..'], // relative to the current nuxt.config.ts
      },
      warmup: {
        clientFiles: [
          resolve(__dirname, 'app/composables/useRichTextEditor/useRichTextEditor.ts'),
          resolve(__dirname, 'app/components/editor/RichTextEditor/RichTextEditor.vue'),
          resolve(__dirname, 'app/components/editor/RichTextEditor/RichTextEditorForm.vue'),
          resolve(__dirname, 'app/composables/useCustomer/useCustomer.ts'),
          resolve(__dirname, 'app/components/EditableBlocks/EditableBlocks.vue'),
          resolve(__dirname, 'app/components/blocks/UtilityBar/UtilityBar.vue'),
          resolve(__dirname, 'app/components/LanguageSelector/flags.ts'),
          resolve(__dirname, 'app/components/blocks/structure/Carousel/Carousel.vue'),
          resolve(__dirname, 'app/utils/tailwindHelper/index.ts'),
          resolve(__dirname, 'modules/paypal/runtime/composables/usePayPal/usePayPal.ts'),
          resolve(__dirname, 'app/utils/blocks/block-factories.ts'),
          resolve(__dirname, 'app/components/editor/Localization/EditorLocalizationDrawer.vue'),
          resolve(__dirname, 'app/components/editor/RichTextEditor/RichTextEditorLinkModal.vue'),
          resolve(__dirname, 'app/components/editor/BlockItemsAccordion/BlockItemsAccordion.vue'),
          // Not app code: these two run on every page (nuxt-viewport's cookie manager, Nuxt devtools' client
          // plugin), but their deps aren't reachable from any file we import, so warm them up directly.
          resolve(__dirname, '../../node_modules/nuxt-viewport/dist/runtime/manager.js'),
          resolve(__dirname, '../../node_modules/@nuxt/devtools/dist/runtime/vue-devtools-client.js'),
        ],
      },
    },
    plugins: [FailOnLargeChunksPlugin, FailOnForbiddenDataInPublicFolderPlugin, FailOnUnmarkedBlockOverridesPlugin],
    resolve: {
      alias: {
        // cookiejs (via nuxt-viewport) ships a UMD `browser` entry without a default export.
        // Vite 8 resolves to it and breaks the client bundle; force the ESM build instead.
        cookiejs: 'cookiejs/dist/cookie.esm.js',
      },
    },
    optimizeDeps: {
      include: [...thirdPartyDeps, ...localPackageDeps],
    },
    build: {
      modulePreload: { polyfill: false },
      // LACCICO (Ladezeit 07.12.2026): Die Startseite lud 192 Programmdateien, 147 davon unter 2 KB, und das Startbild
      // stand erst an Stelle 175 in der Warteschlange. Darum winzige, mehrfach genutzte Module in einer Datei „gemeinsam“
      // bündeln. Vite 8 baut mit Rolldown; dort ersetzt `codeSplitting` das frühere `manualChunks` (beide zusammen:
      // manualChunks wird ignoriert), deshalb die bisherigen Plenty-Regeln hier als Gruppen mit höherer Priorität.
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'block-registry',
                test: (id: string) =>
                  id.includes('utils/blocks/blocks-imports') || /[/\\]blocks[/\\].+[/\\]defaults\.ts$/.test(id),
                priority: 40,
              },
              /*
               * Keep Floating UI separate because it is shared by the storefront and Tiptap.
               * Otherwise it can be absorbed into a Tiptap chunk, causing pages to
               * download the entire editor bundle when e.g. the UtilityBar imports @floating-ui/vue.
               */
              { name: 'floatingUi', test: /@floating-ui[/\\]/, priority: 30 },
              {
                name: 'tiptapExtensions',
                test: /@tiptap[/\\]extension-(color|emoji|highlight|placeholder|text-align|text-style)/,
                priority: 30,
              },
              { name: 'tiptap', test: /@tiptap[/\\]/, priority: 20 },
              {
                name: 'gemeinsam',
                test: (id: string) => !/[/\\](editor|settings)[/\\]/.test(id),
                // nur Module, die beim ersten Laden ohnehin gebraucht werden; ohne diese Einschränkung zog die Gruppe
                // am 07.12. den Seiten-Editor mit (1,9 MB für jeden Besucher)
                tags: ['$initial'],
                maxModuleSize: 4096,
                priority: 1,
              },
            ],
          },
        },
      },
    },
  },
  nitro: {
    prerender: {
      crawlLinks: false,
    },
    compressPublicAssets: true,
  },
  routeRules: {
    '/_ipx/**': { headers: { 'cache-control': `public, max-age=31536000, immutable` } },
    '/_nuxt-plenty/icons/**': { headers: { 'cache-control': `public, max-age=31536000, immutable` } },
    '/_nuxt-plenty/favicon.ico': { headers: { 'cache-control': `public, max-age=86400` } },
    '/_nuxt-plenty/images/**': { headers: { 'cache-control': `max-age=604800` } },
    // LACCICO: verkleinerte Seitenbilder und Karussell (bilder_optimieren.py), 30 Tage im Browser (N 06.12.2026)
    '/_nuxt-plenty/laccico/**': { headers: { 'cache-control': `public, max-age=2592000` } },
    '/favicon.ico': { redirect: { to: '/_nuxt-plenty/favicon.ico', statusCode: 301 } },
    // LACCICO: Kategorie 63 ist die Startseite; ihre Adresse leitet dorthin (in der PWA gibt es dort keinen Inhalt)
    '/laccico-finest-waxed-laces': { redirect: { to: '/', statusCode: 301 } },
    '/en/laccico-finest-waxed-laces': { redirect: { to: '/en', statusCode: 301 } },
    '/fr/laccicolacetsfinscires': { redirect: { to: '/fr', statusCode: 301 } },
  },
  image: {
    provider: 'none',
  },
  pages: true,
  runtimeConfig: {
    public: {
      domain: validateApiUrl(process.env.API_URL) ?? process.env.API_ENDPOINT,
      apiEndpoint: process.env.API_ENDPOINT,
      activeLanguages: process.env.LANGUAGELIST || 'de,en,fr',
      disabledEditorSettings: process.env?.ENABLE_ALL_EDITOR_SETTINGS === '1' ? [] : [],
      cookieGroups: cookieConfig,
      turnstileSiteKey: process.env?.CLOUDFLARETURNSTILEAPISITEKEY ?? '',
      noCache: process.env.NO_CACHE || '',
      configId: process.env.CONFIG_ID || '',
      ...settingsConfig,
      ...runtimeConfig,
      ...featureFlagsConfig,
    },
  },
  modules: [
    '@plentymarkets/shop-core',
    '@plentymarkets/shop-module-mollie',
    '@plentymarkets/shop-module-gtag',
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/image',
    '@nuxt/test-utils/module',
    '@nuxtjs/critters',
    '@nuxtjs/i18n',
    '~~/modules/locale-routes',
    '@nuxtjs/tailwindcss',
    '@nuxtjs/turnstile',
    'nuxt-lazy-hydrate',
    'nuxt-viewport',
    '@vee-validate/nuxt',
    '@vite-pwa/nuxt',
    'nuxt-color-picker',
  ],
  plentySitemap: {
    locales: (process.env.LANGUAGELIST || 'de,en,fr').split(','),
    defaultLocale: nuxtI18nOptions.defaultLocale,
    exclude: [
      '/search',
      '/offline',
      '/my-account**',
      '/readonly-checkout',
      '/set-new-password',
      '/reset-password-success',
      '/cart',
      '/checkout',
      '/confirmation',
      '/wishlist',
      '/login',
      '/register',
      '/reset-password',
      '/favicon.ico',
    ],
  },
  shopCore: {
    apiUrl: validateApiUrl(process.env.API_URL) ?? 'http://localhost:8181',
    apiEndpoint: process.env.API_ENDPOINT,
    configId: Number(process.env.CONFIG_ID) || 1,
    middlewareSSRUrl: 'http://localhost:8181',
  },
  shopModuleMollie: {
    checkoutUrl: paths.checkout,
    liveMode: !process.env.MOLLIE_TEST_MODE,
    confirmationUrl: paths.confirmation,
  },
  fonts: {
    defaults: {
      weights: [400, 500, 600, 700],
    },
    assets: {
      prefix: '/_nuxt-plenty/fonts/',
    },
  },
  i18n: nuxtI18nOptions,
  tailwindcss: {
    configPath: '~/configuration/tailwind.config.ts',
    exposeConfig: true,
  },
  postcss: {
    plugins: {
      'tailwindcss/nesting': false,
    },
  },
  viewport: {
    breakpoints: {
      xs: 380,
      sm: 640,
      md: 768,
      lg: 1040, // LACCICO: iPad Pro 13 hoch (1032 px) zeigt die Tablet-Ansicht (N 22.11.2026)
      '4xl': 1920,
    },
    defaultBreakpoints: {
      mobile: 'sm',
      tablet: 'md',
      desktop: 'lg',
      wideScreen: '4xl',
    },
    fallbackBreakpoint: 'lg',
    cookie: {
      expires: 365,
      name: 'plenty-viewport',
      path: '/',
      sameSite: 'Strict',
      secure: true,
    },
  },
  veeValidate: {
    autoImports: false,
    componentNames: {
      Form: 'VeeForm',
      Field: 'VeeField',
      FieldArray: 'VeeFieldArray',
      ErrorMessage: 'VeeErrorMessage',
    },
  },
  pwa: {
    registerType: 'prompt',
    workbox: {
      navigateFallback: null,
      globPatterns: ['**/*.{js,json,css,html,ico,svg,png,webp,ico,woff,woff2,ttf,eit,otf}', '_nuxt-plenty/icons/*'],
      globIgnores: ['manifest**.webmanifest'],
      additionalManifestEntries: [
        {
          url: '/offline',
          revision: Math.random().toString(32),
        },
      ],
      navigationPreload: true,
      runtimeCaching: [
        {
          urlPattern: ({ request }) => request.mode === 'navigate',
          handler: 'NetworkFirst',
          options: {
            precacheFallback: {
              fallbackURL: '/offline',
            },
          },
        },
        {
          urlPattern: ({ request }) => request.destination === 'image',
          handler: 'NetworkFirst',
          options: {
            cacheName: 'plenty-image-cache',
            expiration: {
              maxEntries: 300,
              maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
            },
            cacheableResponse: {
              statuses: [0, 200],
            },
          },
        },
      ],
      cleanupOutdatedCaches: true,
    },
    manifest: {
      name: process.env.NUXT_PUBLIC_OG_TITLE || process.env.OG_TITLE || 'PlentyONE Shop',
      short_name: process.env.NUXT_PUBLIC_OG_TITLE || process.env.OG_TITLE || 'PlentyONE Shop',
      // LACCICO 10.12. (N): Beschreibung fest, Umgebungsvariable lieferte „PlentyONE Shop“
      description: 'Gewachste Schnürsenkel kaufen – rund und flach',
      theme_color: process.env.NUXT_PUBLIC_PRIMARY_COLOR || '#062633',
      background_color: '#ffffff',
      lang: 'de',
      display: 'standalone',
      start_url: '/',
      scope: '/',
      icons: [
        {
          src: '/_nuxt-plenty/icons/icon-192x192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: '/_nuxt-plenty/icons/icon-512x512.png',
          sizes: '512x512',
          type: 'image/png',
        },
        {
          src: '/_nuxt-plenty/icons/icon-512x512.maskable.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    registerWebManifestInRouteRules: true,
  },
});
