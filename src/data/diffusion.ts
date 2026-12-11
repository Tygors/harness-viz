import raw from './diffusion.json';

export type DiffusionModel = {
  id: string;
  family: string;
  license: string;
  text_encoder: string;
  hidden_size: number;
  text_positions: number;
  vocab_size: number;
  unet_params: number;
  latent_channels: number;
  vae_scale: number;
  prediction_type: string;
  size: number;
};

export type Milestone = {
  step: number;
  t: number;
  image: string;
  latent_l2: number | null;
};

export type DiffusionGen = {
  prompt: string;
  negative_prompt: string;
  steps: number;
  guidance: number;
  seed: number;
  size: number;
  wall_s: number;
  final: string;
  milestones: Milestone[];
  latent_l2_series: number[];
};

export type ForwardStep = {
  t: number;
  alpha_bar: number;
  image: string;
  latent_l2: number;
};

export type DiffusionText = {
  prompt: string;
  ids: number[];
  tokens: string[];
  n_tokens: number;
  embed_dim: number;
  position_norms: number[];
  position_count: number;
  eos_token_id?: number;
  max_sequence_length?: number;
};

export type SchedulerInfo = {
  name: string;
  train_steps: number;
  alphas_cumprod?: number[];
  alphas_cumprod_at?: number[];
};

export type CfgInfo = {
  guidance: number[];
  images: string[];
  wall_s: number[];
};

export type DiffusionEn = {
  model: DiffusionModel;
  scheduler: SchedulerInfo;
  gen: DiffusionGen;
  cfg: CfgInfo;
  forward: {
    prompt: string;
    seed: number;
    steps: ForwardStep[];
  };
  text: DiffusionText;
};

export type DiffusionZh = {
  model: DiffusionModel;
  scheduler: SchedulerInfo;
  gen: DiffusionGen;
  text: DiffusionText;
};

export type DiffusionVideo = {
  model: string;
  base: string;
  motion_adapter: string;
  lightning: string;
  prompt: string;
  seed: number;
  frames: number;
  fps: number;
  duration_s: number;
  steps: number;
  guidance: number;
  size: number;
  wall_s: number;
  frame_assets: string[];
  motion: number[];
};

export type DiffusionData = {
  schema: string;
  generated_at: string;
  gpu: string;
  en: DiffusionEn;
  zh: DiffusionZh;
  video: DiffusionVideo;
};

export const DIFFUSION = raw as DiffusionData;
