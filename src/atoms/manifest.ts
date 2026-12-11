import { def as aiMapDef } from './00-ai-map/meta';
import { AiMapScene } from './00-ai-map/Scene';
import { def as nextTokenDef } from './02-next-token/meta';
import { NextTokenScene } from './02-next-token/Scene';
import { def as tokenizationDef } from './01-tokenization/meta';
import { TokenizationScene } from './01-tokenization/Scene';
import { def as bpeDef } from './01b-bpe/meta';
import { BpeScene } from './01b-bpe/Scene';
import { def as embeddingDef } from './05-embedding/meta';
import { EmbeddingScene } from './05-embedding/Scene';
import { def as attentionDef } from './03-attention/meta';
import { AttentionScene } from './03-attention/Scene';
import { def as blockDef } from './06-transformer-block/meta';
import { TransformerBlockScene } from './06-transformer-block/Scene';
import { def as samplingDef } from './07-logits-sampling/meta';
import { LogitsSamplingScene } from './07-logits-sampling/Scene';
import { def as kvCacheDef } from './08-kv-cache/meta';
import { KvCacheScene } from './08-kv-cache/Scene';
import { def as trainDataDef } from './20-train-data/meta';
import { TrainDataScene } from './20-train-data/Scene';
import { def as crossEntropyDef } from './21-cross-entropy/meta';
import { CrossEntropyScene } from './21-cross-entropy/Scene';
import { def as backpropDef } from './22-backprop/meta';
import { BackpropScene } from './22-backprop/Scene';
import { def as optimizersDef } from './23-optimizers/meta';
import { OptimizersScene } from './23-optimizers/Scene';
import { def as scaleDef } from './24-scale/meta';
import { ScaleScene } from './24-scale/Scene';
import { def as denseMoeDef } from './25-dense-moe/meta';
import { DenseMoeScene } from './25-dense-moe/Scene';
import { def as distillQuantDef } from './26-distill-quant/meta';
import { DistillQuantScene } from './26-distill-quant/Scene';
import { def as trainStepDef } from './04-train-step/meta';
import { TrainStepScene } from './04-train-step/Scene';
import { def as openWeightsDef } from './28-open-weights/meta';
import { OpenWeightsScene } from './28-open-weights/Scene';
import { def as apiDef } from './29-api/meta';
import { ApiScene } from './29-api/Scene';
import { def as promptTemplateDef } from './09-prompt-template/meta';
import { PromptTemplateScene } from './09-prompt-template/Scene';
import { def as contextWindowDef } from './27-context-window/meta';
import { ContextWindowScene } from './27-context-window/Scene';
import { def as hallucinationDef } from './30-hallucination/meta';
import { HallucinationScene } from './30-hallucination/Scene';
import { def as memoryDef } from './31-memory/meta';
import { MemoryScene } from './31-memory/Scene';
import { def as ragDef } from './32-rag/meta';
import { RagScene } from './32-rag/Scene';
import { def as loraDef } from './33-lora/meta';
import { LoraScene } from './33-lora/Scene';
import { def as toolUseDef } from './11-tool-use/meta';
import { ToolUseScene } from './11-tool-use/Scene';
import { def as reactDef } from './12-react/meta';
import { ReactScene } from './12-react/Scene';
import { def as harnessDef } from './10-harness/meta';
import { HarnessScene } from './10-harness/Scene';
import { def as mcpDef } from './13-mcp/meta';
import { McpScene } from './13-mcp/Scene';
import { def as workflowAgentDef } from './14-workflow-vs-agent/meta';
import { WorkflowVsAgentScene } from './14-workflow-vs-agent/Scene';
import { def as skillsDef } from './15-skills/meta';
import { SkillsScene } from './15-skills/Scene';
import { def as subagentsDef } from './16-subagents/meta';
import { SubagentsScene } from './16-subagents/Scene';
import { def as vibeCodingDef } from './17-vibe-coding/meta';
import { VibeCodingScene } from './17-vibe-coding/Scene';
import { def as baseInstructDef } from './18-base-instruct/meta';
import { BaseInstructScene } from './18-base-instruct/Scene';
import { def as reasoningDef } from './19-reasoning/meta';
import { ReasoningScene } from './19-reasoning/Scene';
import { def as multimodalDef } from './34-multimodal/meta';
import { MultimodalScene } from './34-multimodal/Scene';
import { def as diffusionDef } from './35-diffusion/meta';
import { DiffusionScene } from './35-diffusion/Scene';
import { def as evalDef } from './36-eval/meta';
import { EvalScene } from './36-eval/Scene';
import { def as mapDef } from './37-map/meta';
import { MapScene } from './37-map/Scene';
import { def as deepseekDef } from './38-deepseek/meta';
import { DeepSeekScene } from './38-deepseek/Scene';
import type { Atom } from './types';

export const atoms: Atom[] = [
  { def: aiMapDef, Scene: AiMapScene },
  { def: nextTokenDef, Scene: NextTokenScene },
  { def: tokenizationDef, Scene: TokenizationScene },
  { def: bpeDef, Scene: BpeScene },
  { def: embeddingDef, Scene: EmbeddingScene },
  { def: attentionDef, Scene: AttentionScene },
  { def: blockDef, Scene: TransformerBlockScene },
  { def: samplingDef, Scene: LogitsSamplingScene },
  { def: kvCacheDef, Scene: KvCacheScene },
  { def: trainDataDef, Scene: TrainDataScene },
  { def: crossEntropyDef, Scene: CrossEntropyScene },
  { def: backpropDef, Scene: BackpropScene },
  { def: optimizersDef, Scene: OptimizersScene },
  { def: scaleDef, Scene: ScaleScene },
  { def: denseMoeDef, Scene: DenseMoeScene },
  { def: distillQuantDef, Scene: DistillQuantScene },
  { def: trainStepDef, Scene: TrainStepScene },
  { def: openWeightsDef, Scene: OpenWeightsScene },
  { def: apiDef, Scene: ApiScene },
  { def: promptTemplateDef, Scene: PromptTemplateScene },
  { def: contextWindowDef, Scene: ContextWindowScene },
  { def: hallucinationDef, Scene: HallucinationScene },
  { def: memoryDef, Scene: MemoryScene },
  { def: ragDef, Scene: RagScene },
  { def: loraDef, Scene: LoraScene },
  { def: toolUseDef, Scene: ToolUseScene },
  { def: reactDef, Scene: ReactScene },
  { def: harnessDef, Scene: HarnessScene },
  { def: mcpDef, Scene: McpScene },
  { def: workflowAgentDef, Scene: WorkflowVsAgentScene },
  { def: skillsDef, Scene: SkillsScene },
  { def: subagentsDef, Scene: SubagentsScene },
  { def: vibeCodingDef, Scene: VibeCodingScene },
  { def: baseInstructDef, Scene: BaseInstructScene },
  { def: reasoningDef, Scene: ReasoningScene },
  { def: multimodalDef, Scene: MultimodalScene },
  { def: diffusionDef, Scene: DiffusionScene },
  { def: evalDef, Scene: EvalScene },
  { def: mapDef, Scene: MapScene },
  { def: deepseekDef, Scene: DeepSeekScene },
];

export const ATOM_BY_SLUG = new Map(atoms.map((a) => [a.def.slug, a]));
export const ATOM_BY_NUM = new Map(atoms.map((a) => [a.def.num, a]));
