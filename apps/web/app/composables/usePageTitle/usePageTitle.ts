/**
 * Composable for setting the page title.
 * Used in layouts. Title can be changed in pages through the `useHead` composable.
 */
import { metaDefaults, openGraph } from '~/configuration/app.config';

export const usePageTitle = () => {
  const runtimeConfig = useRuntimeConfig().public;

  const { getSetting: getMetaTitle } = useSiteSettings('metaTitle');
  const { getSetting: getOgTitle } = useSiteSettings('ogTitle');

  const defaultTitle = computed(() => getMetaTitle() || runtimeConfig.metaTitle || metaDefaults.title);

  const titleSuffix = computed(() => getOgTitle() || runtimeConfig.ogTitle || openGraph.title);

  useHead({
    titleTemplate: (titleChunk) => {
      const teil = titleChunk || defaultTitle.value;
      // LACCICO (01.12.2026): Ist der Seitentitel gleich dem Anhang, nur einmal zeigen, nie „LACCICO | LACCICO“.
      if (!teil || teil === titleSuffix.value) {
        return titleSuffix.value;
      }

      return `${teil} | ${titleSuffix.value}`;
    },
  });
};
