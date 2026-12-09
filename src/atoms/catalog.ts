import { chapterOf } from './chapters';
import { atoms } from './manifest';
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

const atomByNum = new Map(atoms.map((a) => [a.meta.num, a]));

export const ATOM_BY_NUM = atomByNum;

export const CATALOG: CatalogEntry[] = ROADMAP.map((r) => {
  const atom = atomByNum.get(r.num);
  return {
    num: r.num,
    title: atom?.meta.title ?? r.title,
    slug: atom?.meta.slug,
    subtitle: atom?.meta.subtitle,
    steps: atom?.meta.steps.length,
    seconds: atom ? Math.round(atom.meta.durationInFrames / atom.meta.fps) : undefined,
    chapter: chapterOf(r.num),
    done: !!atom,
    next: r.num === NEXT_NUM,
  };
});

export const DONE_ENTRIES = CATALOG.filter((e) => e.done);
