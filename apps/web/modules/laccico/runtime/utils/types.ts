/** Seitentitel (ohne „| LACCICO“) und Meta-Beschreibung einer Seite. */
export type LaccicoSeitenMeta = { titel: string; beschreibung: string };
/** Shop-Sprachen von LACCICO. */
export type LaccicoSprache = 'de' | 'en' | 'fr';
/** Ein Artikel im Bestseller-Megamenü (Datei laccicoBestsellerMenue.json): Hauptbild, Kurztitel und Link je Sprache; tipp = Bestandstipp statt Bestseller. */
export type LaccicoBestsellerArtikel = {
  id: number;
  tipp: boolean;
  paare: number;
  bestand: number;
  bild: string;
  titel: Partial<Record<LaccicoSprache, string>>;
  pfad: Partial<Record<LaccicoSprache, string>>;
};
/** Inhalt von laccicoBestsellerMenue.json: je Zeile (Kategorie) die Artikel in Anzeigereihenfolge. */
export type LaccicoBestsellerDatei = {
  erstellt: string;
  zeitraumMonate: number;
  zeilen: { kategorie: number; artikel: LaccicoBestsellerArtikel[] }[];
};

/** Händler-Bestellliste (N 23.11.2026): Staffelstufe netto je Paar */
export type LaccicoListenStaffel = { ab: number; preis: number };

/** Eine Zeile der Händler-Bestellliste */
export type LaccicoListenZeile = {
  variationId: number;
  itemId: number;
  nummer: string;
  name: string;
  laenge: string;
  menge: number;
  /** Staffel des Händlers (netto je Paar), aufsteigend nach Menge */
  staffel: LaccicoListenStaffel[];
};

/**
 * Auswahl auf der Kachel: Menge und Preis je Paar der gewählten Länge (null = noch keine Länge).
 * Händler: Staffelpreis netto; Endkunden: Preis für 1 Paar mit Streichpreis der Länge (Rabatt rechnet die Kachel).
 */
/** Auswahl im Kachel-Kauffeld; `variationId` = gewählte Länge, damit das Artikelfenster sie übernimmt (Zettel N 04.12.2026) */
export type LaccicoKartenWahl = { menge: number; preis: number | null; durchgestrichen?: number; variationId?: string };

/** Preis auf der Kachel: Preis je Paar, durchgestrichener Vergleichspreis (0 = keiner), Ersparnis in Prozent (0 = keine) */
export type LaccicoKartenPreis = { preis: number; durchgestrichen: number; prozent: number };

/** Stufe der Rabattstaffel auf den Nettowarenwert (Kundenklasse Standard-Endkunden) */
export type LaccicoWarenwertStufe = { abNetto: number; prozent: number };

/** Staffel-Eintrag, wie ihn der Shop liefert (getGraduatedList) */
export type LaccicoShopStaffel = { quantity: string | number; price: number };

/** Kunde mit Kundenklasse */
export type LaccicoKundeMitKlasse = { classId?: number | null };

/** Antwort der Middleware-Funktion laccicoGewerbeschein (apps/server/laccicoGewerbeschein.ts) */
export type LaccicoGewerbescheinAntwort = { ok: boolean; grund?: string };

/** Google reCAPTCHA v3 im Fenster (nur geladen, wenn der Kunde den Gewerbeschein sendet) */
export type LaccicoGrecaptcha = {
  ready: (fertig: () => void) => void;
  execute: (schluessel: string, optionen: { action: string }) => Promise<string>;
};

/** Sortierung der Wunschliste (Zettel N 03.12.2026) */
export type LaccicoWunschSortierung = 'serie' | 'farbe' | 'preisAuf' | 'preisAb';

/** Wahl im Filter der Wunschliste: leere Liste = alle */
export type LaccicoWunschWahl = { sortierung: LaccicoWunschSortierung; serien: string[]; farben: string[] };

/** Was die Wunschliste je Artikel zum Filtern braucht */
export type LaccicoWunschMerkmale = { serie: string; farbe: string; preis: number };

/** Zustand des Artikelfensters (laccicoArtikelFenster.ts) */
export type LaccicoFensterZustand = {
  offen: boolean;
  itemId: string;
  variationId: string;
  pfad: string;
  /** Zähler, damit das Fenster bei jedem Öffnen neu lädt (auch derselbe Artikel) */
  nummer: number;
  /** Zufällige Kennung je geöffnetem Fenster, steht im Verlaufseintrag (history.state) */
  kennung: string;
};

/** Eine Serie unter dem Bannerbild einer Stil-Kategorie im Hauptmenü (Zettel N 04.12.2026). */
export type LaccicoStilSerie = { link: string; bild: string; kuerzel: string; alt: string };

/** Vorheriger/Nächster Artikel (N 13.12.2026): ein Artikel der Kategorieliste in Anzeigereihenfolge */
export type LaccicoNachbarEintrag = { itemId: string; variationId: string; pfad: string };
/** Kategorie, aus der die Liste stammt (Pfad, Sortierung, Filter wie in der Kategorieansicht) */
export type LaccicoNachbarQuelle = { kategoriePfad: string; sort?: string; facets?: string };
/** Gemerkte Liste: Schlüssel = Quelle als Text, damit sie nur einmal je Kategorie/Filter geladen wird */
export type LaccicoNachbarZustand = {
  quelle: LaccicoNachbarQuelle | null;
  schluessel: string;
  eintraege: LaccicoNachbarEintrag[];
};

/** Artikelvergleich (N 13.12.2026): ein gemerkter Artikel mit allem, was die Vergleichstabelle zeigt */
export type LaccicoVergleichEintrag = {
  itemId: string;
  variationId: string;
  pfad: string;
  name: string;
  bild: string;
  preis: number;
  /** belegter Vergleichspreis (Angebot), 0 = keiner */
  durchgestrichen: number;
  bewertung: number;
  bewertungen: number;
  /** Merkmal → Wert, aus den Plenty-Tags „Merkmal: Wert“ (Tag ohne Doppelpunkt = Farbe) */
  merkmale: Record<string, string>;
};

/** Farbleiste unter dem Hauptbild (N 14.12.2026): ein Artikel einer Farbwelt */
export type LaccicoFarbraumEintrag = {
  itemId: string;
  variationId: string;
  pfad: string;
  name: string;
  bild: string;
  /** Linie aus dem Artikelnamen, z. B. F6-CS; leer, wenn der Name keine nennt */
  linie: string;
};
/** Geladene Farbwelten: Kategorie-ID → Artikel in Anzeigereihenfolge der Kategorie */
export type LaccicoFarbraumZustand = { geladen: boolean; welten: Record<number, LaccicoFarbraumEintrag[]> };
/** Ergebnis für einen Artikel: seine Farbwelt und die übrigen Artikel darin */
export type LaccicoFarbraumTreffer = { kategorieId: number; linie: string; eintraege: LaccicoFarbraumEintrag[] };
