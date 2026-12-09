import type { Locale } from '../i18n/types';
import { chapterOf } from './chapters';
import { atoms, ATOM_BY_NUM } from './manifest';
import { NEXT_NUM, ROADMAP } from './roadmap';

export type CatalogEntry = {
  num: string;
  title: string;
  slug?: string;
  subtitle?: string;
  steps?: number;
  seconds?: number;
  chapter: string;
  done: boolean;
  next: boolean;
};

export { ATOM_BY_NUM };

const cache = new Map<Locale, CatalogEntry[]>();

export function getCatalog(locale: Locale): CatalogEntry[] {
  const hit = cache.get(locale);
  if (hit) return hit;

  const list: CatalogEntry[] = ROADMAP.map((r) => {
    const atom = ATOM_BY_NUM.get(r.num);
    const text = atom?.def.text[locale];
    return {
      num: r.num,
      title: text?.title ?? r.title[locale],
      slug: atom?.def.slug,
      subtitle: text?.subtitle,
      steps: atom?.def.frames.length,
      seconds: atom ? Math.round(atom.def.durationInFrames / atom.def.fps) : undefined,
      chapter: chapterOf(r.num),
      done: !!atom,
      next: r.num === NEXT_NUM,
    };
  });

  cache.set(locale, list);
  return list;
}

export const getDoneEntries = (locale: Locale) => getCatalog(locale).filter((e) => e.done);

export { NEXT_NUM };
export const DONE_COUNT = atoms.length;
