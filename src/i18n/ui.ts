import type { Locale, Localized } from './types';

export const tr = (locale: Locale, zh: string, en: string) =>
  locale === 'zh' ? zh : en;

export const UI = {
  backAll: { zh: '← 全部原子', en: '← All atoms' },
  backAllShort: { zh: '返回全部', en: 'Back to all atoms' },
  catalog: { zh: '☰ 目录', en: '☰ Catalog' },
  catalogTitle: { zh: '目录 · Catalog', en: 'Catalog · 目录' },
  catalogClose: { zh: '关闭目录', en: 'Close catalog' },
  catalogAria: { zh: '原子目录', en: 'Atom catalog' },
  catalogAll: { zh: '查看全部原子 →', en: 'View all atoms →' },
  current: { zh: '当前', en: 'current' },
  next: { zh: '下一步', en: 'next' },
  todo: { zh: '待', en: 'todo' },
  notFound: { zh: '没有这个原子。', en: 'Atom not found.' },
  refs: { zh: '延伸', en: 'Refs' },
  langAria: { zh: '切换语言', en: 'Switch language' },
  credits: { zh: 'Credits · 参考与许可 →', en: 'Credits · licenses →' },
  creditsShort: { zh: 'Credits →', en: 'Credits →' },
  focus: { zh: '焦点', en: 'Focus' },
  focusAria: { zh: '引擎焦点', en: 'Engine focus' },
  prev: { zh: '‹ 上一步', en: '‹ Prev' },
  nextStep: { zh: '下一步 ›', en: 'Next ›' },
  play: { zh: '播放', en: 'Play' },
  pause: { zh: '暂停', en: 'Pause' },
  timeline: { zh: '时间轴', en: 'Timeline' },
  chaptersAria: { zh: '章节', en: 'Chapters' },
  atomsOnline: { zh: '原子已上线', en: 'atoms online' },
  livePreview: { zh: '实时预览', en: 'live preview' },
  open: { zh: '打开 →', en: 'Open →' },
  chapterAtoms: { zh: '本章原子', en: 'Chapter atoms' },
  planned: { zh: '计划中', en: 'planned' },
  search: { zh: '搜索', en: 'Search' },
  palettePlaceholder: { zh: '搜索原子编号或标题…', en: 'Search atom number or title…' },
  paletteEmpty: { zh: '没有匹配的原子', en: 'No matching atoms' },
  paletteHint: { zh: '↑↓ 选择 · ↵ 打开 · esc 关闭', en: '↑↓ select · ↵ open · esc close' },
  paletteAria: { zh: '搜索原子', en: 'Search atoms' },
  online: { zh: '已上线', en: 'live' },
  todoShort: { zh: '待', en: 'todo' },
} satisfies Record<string, Localized<string>>;

export type UIKey = keyof typeof UI;
