import type { Localized } from '../i18n/types';

export type RoadmapEntry = { num: string; title: Localized<string> };

const t = (zh: string, en: string): Localized<string> => ({ zh, en });

/** 完整路线（与 ROADMAP.md 对齐）；已上线知识点的标题以 manifest 为准。 */
export const ROADMAP: RoadmapEntry[] = [
  { num: '0.1', title: t('AI / ML / DL 关系', 'AI / ML / DL') },
  { num: '0.2', title: t('预测下一个字', 'Predict the next token') },
  { num: '1.1', title: t('分词 Tokenization', 'Tokenization') },
  { num: '1.2', title: t('BPE 词表学习', 'Learning BPE merges') },
  { num: '1.3', title: t('词嵌入 Embedding', 'Token embeddings') },
  { num: '1.4', title: t('位置编码', 'Positional encoding') },
  { num: '2.1', title: t('注意力 Attention', 'Attention') },
  { num: '2.2', title: t('Transformer Block', 'Transformer Block') },
  { num: '2.3', title: t('Logits → Softmax → 采样', 'Logits → Softmax → sampling') },
  { num: '2.4', title: t('自回归 + 流式 + KV cache', 'Autoregressive + KV cache') },
  { num: '3.1', title: t('训练数据 x → y', 'Training data x → y') },
  { num: '3.2', title: t('交叉熵损失', 'Cross-entropy loss') },
  { num: '3.3', title: t('反向传播 / 梯度', 'Backpropagation / gradients') },
  { num: '3.4', title: t('优化器 SGD → Adam', 'Optimizer SGD → Adam') },
  { num: '3.5', title: t('训练一步 (dense)', 'One training step (dense)') },
  { num: '3.6', title: t('Base vs Instruct / Chat', 'Base vs instruct / chat') },
  { num: '3.7', title: t('规模与算力', 'Scale and compute') },
  { num: '3.8', title: t('dense vs MoE', 'Dense vs MoE') },
  { num: '3.9', title: t('蒸馏 / 量化', 'Distillation / quantization') },
  { num: '4.1', title: t('开源 / 本地部署', 'Open weights / local') },
  { num: '4.2', title: t('API / API Key', 'API / API keys') },
  { num: '4.3', title: t('提示词 / 对话模板', 'Prompts / chat templates') },
  { num: '4.4', title: t('上下文 / 窗口 / 缓存', 'Context / window / cache') },
  { num: '4.5', title: t('幻觉 / 知识截止', 'Hallucination / cutoff') },
  { num: '4.6', title: t('记忆', 'Memory') },
  { num: '4.7', title: t('RAG / 向量数据库', 'RAG / vector DB') },
  { num: '4.8', title: t('微调 / LoRA', 'Fine-tuning / LoRA') },
  { num: '5.1', title: t('工具调用', 'Tool use') },
  { num: '5.2', title: t('工作流 vs Agent', 'Workflow vs agent') },
  { num: '5.3', title: t('Agent / ReAct', 'Agent / ReAct') },
  { num: '5.4', title: t('Harness', 'Harness') },
  { num: '5.5', title: t('MCP', 'MCP') },
  { num: '5.6', title: t('Skill / 插件', 'Skills / plugins') },
  { num: '5.7', title: t('子代理 / 多智能体', 'Subagents / multi-agent') },
  { num: '5.8', title: t('Vibe Coding', 'Vibe coding') },
  { num: '6.1', title: t('推理模型 / 思维链', 'Reasoning models / CoT') },
  { num: '6.2', title: t('多模态 / 语音', 'Multimodal / speech') },
  { num: '6.3', title: t('扩散 / 文生图', 'Diffusion / image & video') },
  { num: '7.1', title: t('评测 / 数据污染', 'Benchmarks / contamination') },
  { num: '7.2', title: t('AGI / 具身智能', 'AGI / embodiment') },
  { num: '7.3', title: t('记新词的方法', 'How to remember new terms') },
  { num: '7.4', title: t('总结：一张图', 'Summary: one map') },
  { num: '7.5', title: t('读 DeepSeek 日志', 'Reading the DeepSeek changelog') },
];

/** 当前主线的下一步（用于高亮）。 */
export const NEXT_NUM = '6.2';
