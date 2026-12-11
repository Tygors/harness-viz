import raw from './deepseek.json';

export type DSConfig = Record<string, unknown>;

export type DSModel = {
  id: string;
  hf_total: number;
  card_total: string;
  card_active: string;
  config: DSConfig;
  recompute: {
    expert_params: number;
    stored_layer: number;
    stored_experts: number;
    attention_layer: number;
    attention: number;
    embedding: number;
    mtp: number;
    main_without_mtp: number;
    total: number;
    hf_delta: number;
    active: number;
    expert_share: number;
  };
};

export type DSClaim = {
  id: string;
  status: 'verified' | 'code' | 'claim';
  label: string;
  evidence: string;
};

export type DSCode = {
  line: number;
  symbol: string;
  claim: string;
  maps: string;
};

export type DSBench = {
  name: string;
  metric: string;
  shots: string;
  v32: string;
  flash: string;
  pro: string;
};

export type DeepSeekData = {
  schema: string;
  fetched: string;
  license: string;
  sources: Record<string, string>;
  models: {
    pro: DSModel;
    flash: DSModel;
    v32: { id: string; card_total: string; card_active: string; context: string };
  };
  claims: DSClaim[];
  code: DSCode[];
  benchmarks: DSBench[];
};

export const DEEPSEEK = raw as DeepSeekData;

export const B = (n: number) => n / 1e9;
export const TRILLION = (n: number) => n / 1e12;
