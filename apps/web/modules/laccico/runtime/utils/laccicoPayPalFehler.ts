/**
 * Verständliche Meldung, wenn PayPal den Kauf nicht starten kann (N 06.12.2026).
 * Vorher zeigte die Kasse nur „Es ist ein unbekannter Fehler aufgetreten.“ (useHandleError ohne Schlüssel),
 * z. B. beim Vaulting-Fehler am 06.12. Gilt für PayPal, Karte, Google Pay und Apple Pay (alle über PayPal).
 */
const LACCICO_PAYPAL_FEHLER = {
  de: 'Die Zahlung konnte gerade nicht gestartet werden. Bitte versuchen Sie es in einigen Minuten erneut oder wählen Sie Vorkasse. Bei Fragen helfen wir Ihnen unter info@laccico.com.',
  en: 'The payment could not be started just now. Please try again in a few minutes or choose prepayment. If you have any questions, contact us at info@laccico.com.',
  fr: 'Le paiement n’a pas pu être lancé pour le moment. Veuillez réessayer dans quelques minutes ou choisir le paiement anticipé. Pour toute question : info@laccico.com.',
} as const;

/** Meldung in der aktuellen Sprache anzeigen (Rückfall Deutsch) */
export const laccicoPayPalFehlerZeigen = () => {
  if (!import.meta.client) {
    return;
  }
  const sprache = String(useNuxtApp().$i18n.locale.value);
  const message = LACCICO_PAYPAL_FEHLER[(sprache in LACCICO_PAYPAL_FEHLER ? sprache : 'de') as keyof typeof LACCICO_PAYPAL_FEHLER];
  useNotification().send({ type: 'negative', message, persist: true });
};
