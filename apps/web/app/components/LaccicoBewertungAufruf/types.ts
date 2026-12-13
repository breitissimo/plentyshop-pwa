import type { Order } from '@plentymarkets/shop-api';

export type LaccicoBewertungAufrufProps = {
  order: Order;
};

/** Ein gekaufter Artikel mit Link zur Bewertung auf seiner Artikelseite */
export type LaccicoBewertungArtikel = { name: string; link: string };
