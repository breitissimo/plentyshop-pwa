import { describe, expect, it } from 'vitest';
import { erzeugeGiroCode, istGueltigeIban } from '../girocode/girocode';

const BASIS = {
  bic: 'BYLADEM1001',
  name: 'Alexander Breitenbach',
  iban: 'DE89 3704 0044 0532 0130 00',
  betrag: 23.9,
  verwendungszweck: 'Auftrag 164456',
};

describe('girocode', () => {
  it('should build an EPC069-12 version 002 payload with the reference in line 11', () => {
    const inhalt = erzeugeGiroCode(BASIS);

    expect(inhalt).toBe(
      [
        'BCD',
        '002',
        '1',
        'SCT',
        'BYLADEM1001',
        'Alexander Breitenbach',
        'DE89370400440532013000',
        'EUR23.90',
        '',
        '',
        'Auftrag 164456',
      ].join('\n'),
    );
    expect(inhalt!.split('\n')[9]).toBe('');
  });

  it('should remove spaces from IBAN and BIC', () => {
    const zeilen = erzeugeGiroCode({ ...BASIS, bic: 'byla dem1 001' })!.split('\n');

    expect(zeilen[4]).toBe('BYLADEM1001');
    expect(zeilen[6]).toBe('DE89370400440532013000');
  });

  it('should leave the BIC empty when it is invalid', () => {
    expect(erzeugeGiroCode({ ...BASIS, bic: 'XYZ' })!.split('\n')[4]).toBe('');
  });

  it('should return null for an invalid IBAN, missing name or invalid amount', () => {
    expect(erzeugeGiroCode({ ...BASIS, iban: 'DE00370400440532013000' })).toBeNull();
    expect(erzeugeGiroCode({ ...BASIS, name: '  ' })).toBeNull();
    expect(erzeugeGiroCode({ ...BASIS, betrag: 0 })).toBeNull();
    expect(erzeugeGiroCode({ ...BASIS, betrag: Number.NaN })).toBeNull();
  });

  it('should cut name and reference to the allowed length', () => {
    const zeilen = erzeugeGiroCode({ ...BASIS, name: 'N'.repeat(80), verwendungszweck: 'V'.repeat(200) })!.split('\n');

    expect(zeilen[5]).toHaveLength(70);
    expect(zeilen[10]).toHaveLength(140);
  });

  it('should validate IBAN check digits', () => {
    expect(istGueltigeIban('DE89370400440532013000')).toBe(true);
    expect(istGueltigeIban('DE88370400440532013000')).toBe(false);
  });
});
