/** Texte des Artikelvergleichs (N 13.12.2026) in DE/EN/FR */
const TEXTE = {
  de: {
    aufnehmen: 'Zum Vergleich hinzufügen',
    herausnehmen: 'Aus dem Vergleich nehmen',
    voll: 'Höchstens 4 Artikel vergleichen',
    kurz: 'Vergleichen',
    imVergleich: 'Im Vergleich',
    vergleichen: 'Vergleichen',
    leeren: 'Alle entfernen',
    titel: 'Artikel vergleichen',
    preis: 'Preis je Paar',
    bewertung: 'Bewertung',
    entfernen: 'Entfernen',
    ansehen: 'Zum Artikel',
    keine: 'keine',
    schliessen: 'Schließen',
  },
  en: {
    aufnehmen: 'Add to comparison',
    herausnehmen: 'Remove from comparison',
    voll: 'Compare up to 4 products',
    kurz: 'Compare',
    imVergleich: 'In comparison',
    vergleichen: 'Compare',
    leeren: 'Remove all',
    titel: 'Compare products',
    preis: 'Price per pair',
    bewertung: 'Rating',
    entfernen: 'Remove',
    ansehen: 'View product',
    keine: 'none',
    schliessen: 'Close',
  },
  fr: {
    aufnehmen: 'Ajouter à la comparaison',
    herausnehmen: 'Retirer de la comparaison',
    voll: 'Comparer 4 articles au maximum',
    kurz: 'Comparer',
    imVergleich: 'Dans la comparaison',
    vergleichen: 'Comparer',
    leeren: 'Tout retirer',
    titel: 'Comparer les articles',
    preis: 'Prix par paire',
    bewertung: 'Note',
    entfernen: 'Retirer',
    ansehen: 'Voir l’article',
    keine: 'aucune',
    schliessen: 'Fermer',
  },
} as const;

export const useLaccicoVergleichTexte = () => {
  const { locale } = useI18n();
  return computed(() => TEXTE[(locale.value as keyof typeof TEXTE) in TEXTE ? (locale.value as keyof typeof TEXTE) : 'de']);
};
