import data from './base-instruct.json';

// Real Qwen base/instruct runs + MiniMind trainer sources:
// kaggle/atoms/3.6-base-instruct
type RunData = {
  generatedText: string;
  generatedCount: number;
  stopped: boolean;
  seconds: number;
  lastToken: string | null;
};

export type BaseInstructCase = {
  basePrompt: string;
  base: RunData;
  user: string;
  formattedPrompt: string;
  instruct: RunData;
};

const asRun = (value: unknown): RunData => {
  const r = (value ?? {}) as Record<string, unknown>;
  return {
    generatedText: String(r.generatedText ?? '').trim(),
    generatedCount: Number(r.generatedCount ?? 0),
    stopped: Boolean(r.stopped),
    seconds: Number(r.seconds ?? 0),
    lastToken: r.lastToken == null ? null : String(r.lastToken),
  };
};

const locales = (data.locales ?? {}) as Record<string, Record<string, unknown>>;

export const baseInstructCase = (locale: string): BaseInstructCase => {
  const l = locales[locale] ?? locales.en ?? {};
  return {
    basePrompt: String(l.basePrompt ?? ''),
    base: asRun(l.base),
    user: String(l.user ?? ''),
    formattedPrompt: String(l.formattedPrompt ?? ''),
    instruct: asRun(l.instruct),
  };
};

const pair = (data.pair ?? {}) as { base?: string; instruct?: string; quant?: string };

export const BASE_INSTRUCT = {
  pair: {
    base: String(pair.base ?? ''),
    instruct: String(pair.instruct ?? ''),
    quant: String(pair.quant ?? ''),
  },
  baseShort: String(pair.base ?? '').split('/').pop() ?? '',
  instructShort: String(pair.instruct ?? '').split('/').pop() ?? '',
  params: Number(data.params ?? 0),
  note: String(data.note ?? ''),
};
