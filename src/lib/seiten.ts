import fs from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import menueDaten from '../content/einstellungen/menue.json';

export type Seite = CollectionEntry<'seiten'>;

/** Ein Menüpunkt. Unterpunkte können selbst wieder Unterpunkte haben (Menüpunkt ▸ Unterpunkt ▸ Unter-Unterpunkt). */
export type MenueEintrag = { name?: string | null; seite: string | null; unterseiten?: MenueEintrag[] };
export type Aktion = { name?: string | null; seite: string | null; hervorheben?: boolean };
export const menue = menueDaten as { punkte: MenueEintrag[]; aktionen?: Aktion[] };

/** Für jede Seite im Menü die Kette ihrer Oberseiten, z. B. teams → [bunte-liga-dresden, saisons]. */
const vorfahren = new Map<string, string[]>();
(function sammle(eintraege: MenueEintrag[], kette: string[]) {
  for (const e of eintraege) {
    if (!e.seite) continue;
    // Steht eine Seite mehrfach im Menü, zählt die erste Stelle.
    if (!vorfahren.has(e.seite)) vorfahren.set(e.seite, kette);
    sammle(e.unterseiten ?? [], [...kette, e.seite]);
  }
})(menue.punkte, []);

/** Adresse einer Seite. Unterseiten bekommen die Adressen ihrer Oberseiten davor, z. B. /bunte-liga-dresden/saisons/teams/. */
export function seitenUrl(seite: Seite | string): string {
  const id = typeof seite === 'string' ? seite : seite.id;
  if (id === 'start') return '/';
  const kette = (vorfahren.get(id) ?? []).filter((v) => v !== 'start' && v !== id);
  return `/${[...kette, id].join('/')}/`;
}

export type NavItem = { label: string; href: string; children: NavItem[] };

export async function navigation(): Promise<NavItem[]> {
  const alle = await getCollection('seiten');
  const baue = (eintraege: MenueEintrag[] = []): NavItem[] =>
    eintraege.flatMap((e) => {
      const s = alle.find((x) => x.id === e.seite);
      return s ? [{ label: e.name || s.data.titel, href: seitenUrl(s), children: baue(e.unterseiten) }] : [];
    });
  return baue(menue.punkte);
}

export type AktionItem = { label: string; href: string; rot: boolean };

/** Die Buttons rechts im Menü, z. B. Kontakt und Mitgliedschaft. */
export async function aktionen(): Promise<AktionItem[]> {
  const alle = await getCollection('seiten');
  return (menue.aktionen ?? []).flatMap((a) => {
    const s = alle.find((x) => x.id === a.seite);
    return s ? [{ label: a.name || s.data.titel, href: seitenUrl(s), rot: Boolean(a.hervorheben) }] : [];
  });
}

/** Prüft, ob eine Datei aus /public wirklich existiert, damit fehlende Bilder nicht als kaputte Grafik erscheinen. */
export function oeffentlicheDateiExistiert(src?: string | null): src is string {
  if (!src) return false;
  if (/^https?:\/\//.test(src)) return true;
  return fs.existsSync(path.join(process.cwd(), 'public', src));
}
