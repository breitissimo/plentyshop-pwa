/**
 * LACCICO: Eingangsdaten für einen GiroCode (EPC-QR-Code, EPC069-12 Version 002).
 */
export interface GiroCodeDaten {
  /** BIC der Empfängerbank, darf leer sein (in Version 002 innerhalb des EWR optional). */
  bic: string;
  /** Name des Zahlungsempfängers (Kontoinhaber), höchstens 70 Zeichen. */
  name: string;
  /** IBAN des Empfängers, Leerzeichen werden entfernt. */
  iban: string;
  /** Betrag in Euro (0,01 bis 999.999.999,99). */
  betrag: number;
  /** Freier Verwendungszweck, höchstens 140 Zeichen. */
  verwendungszweck: string;
}
