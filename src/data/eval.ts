import raw from './eval.json';

export type EvalItem = {
  i: number;
  question: string;
  choices: string[];
  gold: string;
  raw_query?: string;
};

export type EvalRun = {
  accuracy: number;
  ci: [number, number];
  preds: (string | null)[];
  correct: boolean[];
  outputs: string[];
  completion_tokens: number[];
  wall_s: number[];
  wall_total_s: number;
};

export type EvalBenchmark = {
  name: string;
  dataset: string;
  split: string;
  license: string;
  items_total: number;
  indices: number[];
};

export type ContamItem = {
  i: number;
  original_ppl: number;
  shuffled_ppl: number;
  ratio: number;
};

export type EvalContam = {
  perm: number[];
  per_item: ContamItem[];
  mean_original_ppl: number;
  mean_shuffled_ppl: number;
  mean_ratio: number;
  sample: {
    original_text: string;
    shuffled_text: string;
    original_losses: number[];
    shuffled_losses: number[];
  };
};

export type RunKey = 'greedy' | 'sample_1' | 'sample_2' | 'sample_3' | 'fewshot_4';

export type EvalLang = {
  benchmark: EvalBenchmark;
  items: EvalItem[];
  shots: { n: number; source: string };
  runs: Partial<Record<RunKey, EvalRun>>;
  contamination: EvalContam | null;
};

export type EvalData = {
  schema: string;
  generated_at: string;
  gpu: string;
  chat_model: string;
  base_model: string;
  chat_params: number;
  config: {
    n_items: number;
    max_new_tokens: number;
    temperature: number;
    top_p: number;
    sampled_seeds: number[];
    bootstrap: number;
    thinking: boolean;
  };
  en: EvalLang;
  zh: EvalLang;
};

export const EVAL = raw as EvalData;
