import { lazy, type FC } from 'react';

import { def as aiMapDef } from './00-ai-map/meta';
import { def as nextTokenDef } from './02-next-token/meta';
import { def as tokenizationDef } from './01-tokenization/meta';
import { def as bpeDef } from './01b-bpe/meta';
import { def as embeddingDef } from './05-embedding/meta';
import { def as positionDef } from './01c-position/meta';
import { def as attentionDef } from './03-attention/meta';
import { def as blockDef } from './06-transformer-block/meta';
import { def as samplingDef } from './07-logits-sampling/meta';
import { def as kvCacheDef } from './08-kv-cache/meta';
import { def as trainDataDef } from './20-train-data/meta';
import { def as crossEntropyDef } from './21-cross-entropy/meta';
import { def as backpropDef } from './22-backprop/meta';
import { def as optimizersDef } from './23-optimizers/meta';
import { def as scaleDef } from './24-scale/meta';
import { def as denseMoeDef } from './25-dense-moe/meta';
import { def as distillQuantDef } from './26-distill-quant/meta';
import { def as trainStepDef } from './04-train-step/meta';
import { def as openWeightsDef } from './28-open-weights/meta';
import { def as apiDef } from './29-api/meta';
import { def as promptTemplateDef } from './09-prompt-template/meta';
import { def as contextWindowDef } from './27-context-window/meta';
import { def as hallucinationDef } from './30-hallucination/meta';
import { def as memoryDef } from './31-memory/meta';
import { def as ragDef } from './32-rag/meta';
import { def as loraDef } from './33-lora/meta';
import { def as toolUseDef } from './11-tool-use/meta';
import { def as reactDef } from './12-react/meta';
import { def as harnessDef } from './10-harness/meta';
import { def as mcpDef } from './13-mcp/meta';
import { def as workflowAgentDef } from './14-workflow-vs-agent/meta';
import { def as skillsDef } from './15-skills/meta';
import { def as subagentsDef } from './16-subagents/meta';
import { def as vibeCodingDef } from './17-vibe-coding/meta';
import { def as baseInstructDef } from './18-base-instruct/meta';
import { def as reasoningDef } from './19-reasoning/meta';
import { def as multimodalDef } from './34-multimodal/meta';
import { def as diffusionDef } from './35-diffusion/meta';
import { def as evalDef } from './36-eval/meta';
import { def as mapDef } from './37-map/meta';
import { def as deepseekDef } from './38-deepseek/meta';
import { def as agiWorldDef } from './39-agi-world/meta';
import { def as newTermsDef } from './40-new-terms/meta';
import type { Atom, SceneProps } from './types';

/** Load a scene only when its route/home preview actually mounts it. */
function scene<T>(load: () => Promise<T>, pick: (m: T) => FC<SceneProps>): FC<SceneProps> {
  return lazy(() => load().then((m) => ({ default: pick(m) }))) as unknown as FC<SceneProps>;
}

export const atoms: Atom[] = [
  { def: aiMapDef, Scene: scene(() => import('./00-ai-map/Scene'), (m) => m.AiMapScene) },
  { def: nextTokenDef, Scene: scene(() => import('./02-next-token/Scene'), (m) => m.NextTokenScene) },
  { def: tokenizationDef, Scene: scene(() => import('./01-tokenization/Scene'), (m) => m.TokenizationScene) },
  { def: bpeDef, Scene: scene(() => import('./01b-bpe/Scene'), (m) => m.BpeScene) },
  { def: embeddingDef, Scene: scene(() => import('./05-embedding/Scene'), (m) => m.EmbeddingScene) },
  { def: positionDef, Scene: scene(() => import('./01c-position/Scene'), (m) => m.PositionScene) },
  { def: attentionDef, Scene: scene(() => import('./03-attention/Scene'), (m) => m.AttentionScene) },
  { def: blockDef, Scene: scene(() => import('./06-transformer-block/Scene'), (m) => m.TransformerBlockScene) },
  { def: samplingDef, Scene: scene(() => import('./07-logits-sampling/Scene'), (m) => m.LogitsSamplingScene) },
  { def: kvCacheDef, Scene: scene(() => import('./08-kv-cache/Scene'), (m) => m.KvCacheScene) },
  { def: trainDataDef, Scene: scene(() => import('./20-train-data/Scene'), (m) => m.TrainDataScene) },
  { def: crossEntropyDef, Scene: scene(() => import('./21-cross-entropy/Scene'), (m) => m.CrossEntropyScene) },
  { def: backpropDef, Scene: scene(() => import('./22-backprop/Scene'), (m) => m.BackpropScene) },
  { def: optimizersDef, Scene: scene(() => import('./23-optimizers/Scene'), (m) => m.OptimizersScene) },
  { def: scaleDef, Scene: scene(() => import('./24-scale/Scene'), (m) => m.ScaleScene) },
  { def: denseMoeDef, Scene: scene(() => import('./25-dense-moe/Scene'), (m) => m.DenseMoeScene) },
  { def: distillQuantDef, Scene: scene(() => import('./26-distill-quant/Scene'), (m) => m.DistillQuantScene) },
  { def: trainStepDef, Scene: scene(() => import('./04-train-step/Scene'), (m) => m.TrainStepScene) },
  { def: openWeightsDef, Scene: scene(() => import('./28-open-weights/Scene'), (m) => m.OpenWeightsScene) },
  { def: apiDef, Scene: scene(() => import('./29-api/Scene'), (m) => m.ApiScene) },
  { def: promptTemplateDef, Scene: scene(() => import('./09-prompt-template/Scene'), (m) => m.PromptTemplateScene) },
  { def: contextWindowDef, Scene: scene(() => import('./27-context-window/Scene'), (m) => m.ContextWindowScene) },
  { def: hallucinationDef, Scene: scene(() => import('./30-hallucination/Scene'), (m) => m.HallucinationScene) },
  { def: memoryDef, Scene: scene(() => import('./31-memory/Scene'), (m) => m.MemoryScene) },
  { def: ragDef, Scene: scene(() => import('./32-rag/Scene'), (m) => m.RagScene) },
  { def: loraDef, Scene: scene(() => import('./33-lora/Scene'), (m) => m.LoraScene) },
  { def: toolUseDef, Scene: scene(() => import('./11-tool-use/Scene'), (m) => m.ToolUseScene) },
  { def: reactDef, Scene: scene(() => import('./12-react/Scene'), (m) => m.ReactScene) },
  { def: harnessDef, Scene: scene(() => import('./10-harness/Scene'), (m) => m.HarnessScene) },
  { def: mcpDef, Scene: scene(() => import('./13-mcp/Scene'), (m) => m.McpScene) },
  { def: workflowAgentDef, Scene: scene(() => import('./14-workflow-vs-agent/Scene'), (m) => m.WorkflowVsAgentScene) },
  { def: skillsDef, Scene: scene(() => import('./15-skills/Scene'), (m) => m.SkillsScene) },
  { def: subagentsDef, Scene: scene(() => import('./16-subagents/Scene'), (m) => m.SubagentsScene) },
  { def: vibeCodingDef, Scene: scene(() => import('./17-vibe-coding/Scene'), (m) => m.VibeCodingScene) },
  { def: baseInstructDef, Scene: scene(() => import('./18-base-instruct/Scene'), (m) => m.BaseInstructScene) },
  { def: reasoningDef, Scene: scene(() => import('./19-reasoning/Scene'), (m) => m.ReasoningScene) },
  { def: multimodalDef, Scene: scene(() => import('./34-multimodal/Scene'), (m) => m.MultimodalScene) },
  { def: diffusionDef, Scene: scene(() => import('./35-diffusion/Scene'), (m) => m.DiffusionScene) },
  { def: evalDef, Scene: scene(() => import('./36-eval/Scene'), (m) => m.EvalScene) },
  { def: mapDef, Scene: scene(() => import('./37-map/Scene'), (m) => m.MapScene) },
  { def: deepseekDef, Scene: scene(() => import('./38-deepseek/Scene'), (m) => m.DeepSeekScene) },
  { def: agiWorldDef, Scene: scene(() => import('./39-agi-world/Scene'), (m) => m.AgiWorldScene) },
  { def: newTermsDef, Scene: scene(() => import('./40-new-terms/Scene'), (m) => m.NewTermsScene) },
];

export const ATOM_BY_SLUG = new Map(atoms.map((a) => [a.def.slug, a]));
export const ATOM_BY_NUM = new Map(atoms.map((a) => [a.def.num, a]));
