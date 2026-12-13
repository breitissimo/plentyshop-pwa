export type LaccicoFarbraumProps = {
  name: string;
  type: string;
  /** ort: „bild“ unter dem Hauptbild (ab Tablet), „kauf“ unter dem Kaufknopf (nur Handy) */
  content?: { text?: { titel?: string }; ort?: 'bild' | 'kauf' };
  meta: { uuid: string };
};
