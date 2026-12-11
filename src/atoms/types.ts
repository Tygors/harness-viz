import type { FC } from 'react';

import type { Locale, Localized } from '../i18n/types';

export type AtomRef = { label: string; href: string };

/** 双引擎同屏：对照 / 只看英文 / 只看中文 */
export type FocusMode = 'all' | 'en' | 'zh';

export type CodeCell = { code: string; output: string };

export type SceneProps = { focus?: FocusMode; locale?: Locale };

export type Step = {
  /** 该步骤动画/高亮开始生效的帧（用于推导当前步骤） */
  from: number;
  /** 点击该步骤时 seek 到的帧（动画已稳定的画面） */
  at: number;
  /** 高亮的代码行（1-based），可一行或几行 */
  lines: number[];
  /** 一句话说明 */
  note: string;
};

/** 语言中立：帧、行号、尺寸，不随 locale 改变 */
export type AtomFrame = Omit<Step, 'note'>;

/** 每个 locale 的全部文案（代码、Output、cell 也跟着语言走） */
export type AtomText = {
  title: string;
  subtitle: string;
  tags?: string[];
  refs?: AtomRef[];
  code: string;
  /** notes[i] 对应 frames[i] */
  notes: string[];
  outputs?: string[];
  cells?: CodeCell[];
  cellsByFocus?: Partial<Record<FocusMode, CodeCell[]>>;
};

export type AtomDef = {
  slug: string;
  num: string;
  durationInFrames: number;
  fps: number;
  /** 首页缩略图使用的稳定帧；缺省用最后一步的 at */
  posterFrame?: number;
  /** 分屏（左动画+右代码）或单屏图（◇ 概念/关系，无代码面板）；缺省 split */
  layout?: 'split' | 'figure';
  /** 出现「对照 | EN | 中」切换；缺省 = 无焦点切换 */
  focus?: FocusMode[];
  /** 每个 locale 默认焦点（例如 2.1 = en / zh） */
  defaultFocus?: Partial<Record<Locale, FocusMode>>;
  frames: AtomFrame[];
  text: Localized<AtomText>;
};

export type AtomMeta = Omit<AtomDef, 'text' | 'frames'> &
  AtomText & {
    steps: Step[];
  };

export type Atom = {
  def: AtomDef;
  Scene: FC<SceneProps>;
};

const DEV = (import.meta as { env?: { DEV?: boolean } }).env?.DEV;

export function buildMeta(def: AtomDef, locale: Locale): AtomMeta {
  const text = def.text[locale];
  if (DEV) {
    if (def.frames.length !== text.notes.length) {
      console.warn(
        `[${def.slug}] frames=${def.frames.length} notes=${text.notes.length} (${locale})`,
      );
    }
    const codeLines = text.code ? text.code.trimEnd().split('\n').length : 0;
    if (codeLines) {
      for (const [i, frame] of def.frames.entries()) {
        const bad = frame.lines.filter((n) => n < 1 || n > codeLines);
        if (bad.length) {
          console.warn(
            `[${def.slug}] step ${i + 1} lines ${bad.join(',')} outside 1–${codeLines} (${locale})`,
          );
        }
      }
    }
    const cellGroups: Array<[string, CodeCell[] | undefined]> = [
      ['cells', text.cells],
      ...Object.entries(text.cellsByFocus ?? {}),
    ];
    for (const [key, cells] of cellGroups) {
      if (cells && cells.length !== def.frames.length) {
        console.warn(
          `[${def.slug}] ${key}=${cells.length} cells vs frames=${def.frames.length} (${locale})`,
        );
      }
    }
  }
  const steps: Step[] = def.frames.map((frame, i) => ({
    ...frame,
    note: text.notes[i] ?? '',
  }));
  return {
    slug: def.slug,
    num: def.num,
    durationInFrames: def.durationInFrames,
    fps: def.fps,
    posterFrame: def.posterFrame,
    layout: def.layout,
    focus: def.focus,
    defaultFocus: def.defaultFocus,
    title: text.title,
    subtitle: text.subtitle,
    tags: text.tags,
    refs: text.refs,
    code: text.code,
    notes: text.notes,
    outputs: text.outputs,
    cells: text.cells,
    cellsByFocus: text.cellsByFocus,
    steps,
  };
}

export function defaultFocusFor(meta: AtomMeta, locale: Locale): FocusMode {
  return (
    meta.defaultFocus?.[locale] ??
    (meta.focus?.includes(locale) ? locale : 'all')
  );
}
