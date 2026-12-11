import liga from '../content/einstellungen/liga.json';
import verein from '../content/einstellungen/verein.json';

export type Saison = {
  name: string; teams?: number | null; spieler?: number | null; spiele?: number | null; tore?: number | null;
  spieltage?: { datum: string; uhrzeit?: string; ort?: string }[];
  teamsListe?: { name?: string; info?: string }[];
  ergebnisse?: { spieltag?: string; heim?: string; gast?: string; ergebnis?: string }[];
  spielplanLink?: string | null;
};

// Jede Saison ist eine eigene Datei in src/content/saisons/ (im Editor: BUNTE Liga → Liga-Saisons).
const dateien = import.meta.glob<Saison>('../content/saisons/*.json', { eager: true, import: 'default' });
export const saisons: Record<string, Saison> = Object.fromEntries(
  Object.entries(dateien).map(([pfad, daten]) => [pfad.split('/').pop()!.replace(/\.json$/, ''), daten]),
);

/** Die gewünschte Saison, sonst die als aktuell eingestellte, sonst die neueste. */
export function saison(id?: string | null): Saison | undefined {
  const aktuell = (liga as { aktuelleSaison?: string | null }).aktuelleSaison;
  const neueste = Object.keys(saisons).sort().pop();
  return saisons[id || ''] ?? saisons[aktuell || ''] ?? (neueste ? saisons[neueste] : undefined);
}

export { liga, verein };
