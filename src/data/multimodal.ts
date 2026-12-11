import raw from './multimodal.json';

export type TtsRun = {
  id: 'zh' | 'en';
  text: string;
  language: string;
  speaker: string;
  instruct: string;
  duration_s: number;
  sample_rate: number;
  samples: number;
  audio_tokens: number;
  rms: number;
  peak: number;
  wall_s: number;
  rtf: number;
  envelope: number[];
};

export type AsrRun = {
  id: 'human-en' | 'tts-zh' | 'tts-en';
  kind: 'human' | 'synthetic';
  source: string;
  duration_s: number;
  language: string;
  text: string;
  chars: number;
  words: number;
  text_tokens: number;
  wall_s: number;
  rtf: number;
  mel_frames: number | null;
  encoder_positions: number | null;
  padded_s: number | null;
  audio_positions: number | null;
};

export type AudioConfig = {
  num_mel_bins: number;
  chunk_length_s: number;
  nb_max_frames: number;
  max_source_positions: number;
  positions_per_chunk: number;
  positions_per_second: number;
  encoder_layers: number;
  text_layers: number;
};

export type MultimodalData = {
  schema: string;
  pending?: boolean;
  generated_at: string;
  env: Record<string, string>;
  tts: {
    model: string;
    license: string;
    token_rate_hz: number;
    runs: TtsRun[];
  };
  asr: {
    model: string;
    license: string;
    audio_config: AudioConfig;
    runs: AsrRun[];
    mel: number[][];
  };
};

export const MULTIMODAL = raw as unknown as MultimodalData;
