import data from './reasoning.json';

// Real Qwen3.5-9B (4bit) thinking on/off runs: kaggle/atoms/6.1-reasoning
const clean = (s: unknown) =>
  String(s ?? '')
    .replace(/<\/?think>/gi, '')
    .replace(/<\|[^|]*\|>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

type BudgetRun = {
  max_new: number;
  tokens: number;
  think_tokens: number;
  answer: string;
  truncated: boolean;
  has_answer: boolean;
  seconds: number;
};

type SideRun = {
  answer: string;
  tokens: number;
  answer_tokens: number;
  seconds: number;
  correct: boolean;
};

type ThinkingRun = SideRun & { think: string; think_tokens: number; truncated: boolean };

type CaseData = {
  id: string;
  lang: string;
  question: string;
  gold: string;
  direct: SideRun;
  thinking: ThinkingRun;
  budgets: BudgetRun[];
};

const cases: CaseData[] = (data.cases as Array<Record<string, unknown>>).map((c) => {
  const direct = c.direct as Record<string, unknown>;
  const thinking = c.thinking as Record<string, unknown>;
  return {
    id: String(c.id),
    lang: String(c.lang),
    question: String(c.question),
    gold: String(c.gold),
    direct: {
      answer: clean(direct.answer),
      tokens: Number(direct.tokens),
      answer_tokens: Number(direct.answer_tokens),
      seconds: Number(direct.seconds),
      correct: Boolean(direct.correct),
    },
    thinking: {
      answer: clean(thinking.answer),
      think: String(thinking.think ?? ''),
      tokens: Number(thinking.tokens),
      think_tokens: Number(thinking.think_tokens),
      answer_tokens: Number(thinking.answer_tokens),
      seconds: Number(thinking.seconds),
      correct: Boolean(thinking.correct),
      truncated: Boolean(thinking.truncated),
    },
    budgets: (c.budgets as Array<Record<string, unknown>>).map((b) => ({
      max_new: Number(b.max_new),
      tokens: Number(b.tokens),
      think_tokens: Number(b.think_tokens),
      answer: clean(b.answer),
      truncated: Boolean(b.truncated),
      has_answer: Boolean(b.has_answer),
      seconds: Number(b.seconds),
    })),
  };
});

export const reasoningCase = (locale: string) =>
  cases.find((c) => c.lang === locale) ?? cases[0];

export const thinkLines = (text: string, max = 9, width = 88) => {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const shown = lines.slice(0, max);
  return {
    lines: shown.map((l) => (l.length > width ? `${l.slice(0, width)}…` : l)),
    more: Math.max(0, lines.length - shown.length),
  };
};

export const REASONING = {
  model: String(data.model ?? ''),
  short: String(data.model ?? '').split('/').pop() || '',
  device: String(data.device ?? ''),
  cases,
};
