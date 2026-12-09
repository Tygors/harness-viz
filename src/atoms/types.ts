import type { FC } from 'react';

export type AtomRef = { label: string; href: string };

/** 双引擎同屏：对照 / 只看英文 / 只看中文 */
export type FocusMode = 'all' | 'en' | 'zh';

export type CodeCell = { code: string; output: string };

export type SceneProps = { focus?: FocusMode };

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

export type AtomMeta = {
  slug: string;
  num: string;
  title: string;
  subtitle: string;
  durationInFrames: number;
  fps: number;
  /** 首页缩略图使用的稳定帧；缺省用最后一步的 at */
  posterFrame?: number;
  /** 右栏展示的 Python 概念代码（同段代码覆盖中英两组例子） */
  code: string;
  steps: Step[];
  /** 与 steps 对齐的预写输出（Jupyter Out 区） */
  outputs?: string[];
  /** 多 cell notebook（优先于单 cell；来自真实 notebook.json） */
  cells?: CodeCell[];
  /** 按焦点切换的 cell 组（来自 notebook.json 的 cells.all / cells.en / cells.zh） */
  cellsByFocus?: Partial<Record<FocusMode, CodeCell[]>>;
  /** 出现「对照 | EN | 中」切换；缺省 = 无焦点切换 */
  focus?: FocusMode[];
  tags?: string[];
  /** 延伸阅读 / 成熟项目外链 */
  refs?: AtomRef[];
};

export type Atom = {
  meta: AtomMeta;
  Scene: FC<SceneProps>;
};
