import type { LaccicoKundeMitKlasse } from '../utils/types';

/**
 * LACCICO: Händler (Klasse 7) bestellen über die Bestellliste, nicht über Warenkorb und Kasse (N 23.11.2026).
 * Livegang-Prüfung 3.4 (03.12.2026): /warenkorb und /checkout waren für Händler direkt aufrufbar und zeigten
 * einen alten Warenkorb. Diese Seiten leiten Händler jetzt auf die Händler-Startseite /haendler.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const ohneSprache = to.path.replace(/^\/(de|en|fr)(?=\/|$)/, '').replace(/\/$/, '') || '/';
  if (!LACCICO_HAENDLER_GESPERRT.includes(ohneSprache)) {
    return;
  }
  // nur im lokalen Testserver: ?haendler=1 wie in useLaccicoHaendler
  const testHaendler = import.meta.dev && to.query.haendler === '1';
  await useFetchSession().fetchSession();
  const { user } = useCustomer();
  if (!testHaendler && (user.value as LaccicoKundeMitKlasse | null)?.classId !== LACCICO_HAENDLER_KLASSE) {
    return;
  }
  return navigateTo(useLocalizedPath()('/haendler'), { redirectCode: 302 });
});
