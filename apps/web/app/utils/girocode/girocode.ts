import type { GiroCodeDaten } from './types';

const GIROCODE_MAX_NAME = 70;
const GIROCODE_MAX_VERWENDUNGSZWECK = 140;
const GIROCODE_MAX_BETRAG = 999999999.99;

/**
 * LACCICO: Entfernt Leerzeichen und macht Großbuchstaben (IBAN/BIC aus Plenty können Leerzeichen enthalten).
 * @param wert - IBAN oder BIC wie eingetragen.
 * @returns Bereinigter Wert.
 */
export const giroCodeBereinigen = (wert: string): string => (wert ?? '').replace(/\s+/g, '').toUpperCase();

/**
 * LACCICO: Prüft eine IBAN nach ISO 13616 (Aufbau und Prüfsumme modulo 97).
 * @param iban - IBAN ohne Leerzeichen.
 * @returns true, wenn die IBAN gültig ist.
 */
export const istGueltigeIban = (iban: string): boolean => {
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) {
    return false;
  }
  const umgestellt = iban.slice(4) + iban.slice(0, 4);
  let rest = 0;
  for (const zeichen of umgestellt) {
    const ziffern = /\d/.test(zeichen) ? zeichen : String(zeichen.charCodeAt(0) - 55);
    for (const ziffer of ziffern) {
      rest = (rest * 10 + Number(ziffer)) % 97;
    }
  }
  return rest === 1;
};

/**
 * LACCICO: Baut den Inhalt eines GiroCodes (EPC-QR-Code) nach EPC069-12, Version 002, Zeichensatz UTF-8.
 * Zeilen: BCD, 002, 1, SCT, BIC, Name, IBAN, Betrag, Zweck (leer), Referenz (leer), Verwendungszweck.
 * Der Verwendungszweck steht im freien Feld (Zeile 11), nicht im Feld für strukturierte RF-Referenzen.
 * @param daten - Empfänger, Betrag und Verwendungszweck.
 * @returns Inhalt für den QR-Code, oder null, wenn die Daten nicht normgerecht sind.
 */
export const erzeugeGiroCode = (daten: GiroCodeDaten): string | null => {
  const iban = giroCodeBereinigen(daten.iban);
  const bic = giroCodeBereinigen(daten.bic);
  const name = (daten.name ?? '').trim().slice(0, GIROCODE_MAX_NAME);
  const verwendungszweck = (daten.verwendungszweck ?? '').trim().slice(0, GIROCODE_MAX_VERWENDUNGSZWECK);

  if (!istGueltigeIban(iban) || !name) {
    return null;
  }
  if (!Number.isFinite(daten.betrag) || daten.betrag < 0.01 || daten.betrag > GIROCODE_MAX_BETRAG) {
    return null;
  }

  const bicGueltig = /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(bic);

  return [
    'BCD',
    '002',
    '1',
    'SCT',
    bicGueltig ? bic : '',
    name,
    iban,
    `EUR${daten.betrag.toFixed(2)}`,
    '',
    '',
    verwendungszweck,
  ].join('\n');
};
