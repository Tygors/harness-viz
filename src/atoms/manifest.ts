import { meta as nextTokenMeta } from './02-next-token/meta';
import { NextTokenScene } from './02-next-token/Scene';
import { meta as tokenizationMeta } from './01-tokenization/meta';
import { TokenizationScene } from './01-tokenization/Scene';
import { meta as bpeMeta } from './01b-bpe/meta';
import { BpeScene } from './01b-bpe/Scene';
import { meta as embeddingMeta } from './05-embedding/meta';
import { EmbeddingScene } from './05-embedding/Scene';
import { meta as attentionMeta } from './03-attention/meta';
import { AttentionScene } from './03-attention/Scene';
import { meta as blockMeta } from './06-transformer-block/meta';
import { TransformerBlockScene } from './06-transformer-block/Scene';
import { meta as samplingMeta } from './07-logits-sampling/meta';
import { LogitsSamplingScene } from './07-logits-sampling/Scene';
import { meta as kvCacheMeta } from './08-kv-cache/meta';
import { KvCacheScene } from './08-kv-cache/Scene';
import { meta as trainStepMeta } from './04-train-step/meta';
import { TrainStepScene } from './04-train-step/Scene';
import type { Atom } from './types';

export const atoms: Atom[] = [
  { meta: nextTokenMeta, Scene: NextTokenScene },
  { meta: tokenizationMeta, Scene: TokenizationScene },
  { meta: bpeMeta, Scene: BpeScene },
  { meta: embeddingMeta, Scene: EmbeddingScene },
  { meta: attentionMeta, Scene: AttentionScene },
  { meta: blockMeta, Scene: TransformerBlockScene },
  { meta: samplingMeta, Scene: LogitsSamplingScene },
  { meta: kvCacheMeta, Scene: KvCacheScene },
  { meta: trainStepMeta, Scene: TrainStepScene },
];

export const roadmapPreview = [
  { num: '3.1', title: '训练数据 x → y', phase: '3' },
  { num: '3.2', title: '交叉熵损失', phase: '3' },
  { num: '3.3', title: '反向传播 / 梯度', phase: '3' },
  { num: '3.4', title: '优化器 SGD → Adam', phase: '3' },
  { num: '3.6', title: '预训练 vs SFT', phase: '3' },
];
