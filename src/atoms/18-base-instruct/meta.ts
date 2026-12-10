import { BASE_INSTRUCT } from '../../data/baseInstruct';
import type { AtomDef } from '../types';

const PAIR =
  BASE_INSTRUCT.baseShort && BASE_INSTRUCT.instructShort
    ? `${BASE_INSTRUCT.baseShort} / ${BASE_INSTRUCT.instructShort}`
    : 'Qwen base / chat';

const CODE = `# code: Unsloth (Qwen's recommended framework) · behavior: ${PAIR}
from unsloth import FastLanguageModel, PatchDPOTrainer
from unsloth.chat_templates import train_on_responses_only
from trl import SFTTrainer, SFTConfig, DPOTrainer, DPOConfig

# 1) continued pretraining on raw text (Qwen's own pretrain loop is not public)
model, tok = FastLanguageModel.from_pretrained(
    model_name="Qwen/Qwen3.5-9B-Base", max_seq_length=2048, load_in_4bit=True)
model = FastLanguageModel.get_peft_model(
    model, r=16, target_modules=[
        "q_proj", "k_proj", "v_proj", "o_proj",
        "gate_proj", "up_proj", "down_proj"])
trainer = SFTTrainer(model=model, tokenizer=tok, train_dataset=raw_text,
    args=SFTConfig(max_steps=100))
trainer.train()

# 2) SFT: only the assistant response contributes to the loss
trainer = SFTTrainer(model=model, tokenizer=tok, train_dataset=sft_pairs,
    args=SFTConfig(max_seq_length=2048, max_steps=100))
trainer = train_on_responses_only(
    trainer, instruction_part="<|im_start|>user\\n",
    response_part="<|im_start|>assistant\\n")
trainer.train()

# 3) DPO: chosen vs rejected; Unsloth patches TRL's DPOTrainer
PatchDPOTrainer()
dpo = DPOTrainer(model=model, ref_model=None, beta=0.1,
    train_dataset=prefs, args=DPOConfig(max_steps=100), tokenizer=tok)
dpo.train()

# 4) inference: Qwen chat template + generate until EOS
FastLanguageModel.for_inference(model)
prompt = tok.apply_chat_template(messages, add_generation_prompt=True)
out = model.generate(**tok(prompt, return_tensors="pt"), max_new_tokens=128)`;

export const def: AtomDef = {
  slug: 'base-instruct',
  num: '3.6',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  focus: ['all', 'en', 'zh'],
  defaultFocus: { en: 'en', zh: 'zh' },
  frames: [
    { from: 0, at: 60, lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] },
    { from: 90, at: 140, lines: [17, 18, 19, 20, 21, 22, 23] },
    { from: 180, at: 225, lines: [25, 26, 27, 28, 29] },
    { from: 250, at: 285, lines: [31, 32, 33, 34] },
  ],
  text: {
    zh: {
      title: '预训练 → 微调 → 对齐：Base 与 Instruct/Chat',
      subtitle: `预训练得到 base；SFT + 偏好对齐得到 instruct/chat。行为对比用真实 ${PAIR}（4bit）；右栏代码来自 Unsloth（Qwen 官方推荐的训练框架）。Qwen 原始 pretrain/trainer 未公开，预训练段用 base + 继续预训练演示。`,
      tags: ['pretraining', 'sft', 'dpo', 'unsloth', 'qwen'],
      refs: [
        {
          label: 'Unsloth · Fine-tune Qwen3.5',
          href: 'https://unsloth.ai/docs/models/qwen3.5/fine-tune',
        },
        { label: 'Qwen3.5-9B', href: 'https://huggingface.co/Qwen/Qwen3.5-9B' },
        {
          label: 'InstructGPT (Ouyang et al., 2022)',
          href: 'https://arxiv.org/abs/2203.02155',
        },
      ],
      code: CODE,
      notes: [
        '继续预训练：Unsloth 在 Qwen base 上做 next-token；Qwen 原始预训练代码未公开，这里是官方推荐框架的可复现写法',
        'SFT：Unsloth train_on_responses_only 只对 assistant 回复计 loss；从 base 继续',
        'DPO：Unsloth patch TRL DPOTrainer；chosen / rejected，ref_model=None，参考模型冻结',
        '推理：Qwen chat template + Unsloth for_inference，生成到 EOS；左栏是真实 Qwen base/chat 对比',
      ],
      outputs: [
        'Qwen base → 强制 48 token，仍在续写',
        'Qwen chat → 回答后停在 EOS',
        'Unsloth DPO → chosen ↑ / rejected ↓',
        'Qwen: base 继续写 · chat 到点停',
      ],
    },
    en: {
      title: 'Pretraining → fine-tuning → alignment: base & instruct/chat',
      subtitle: `Pretraining gives a base model; SFT + preference alignment give an instruct/chat model. Behavior uses a real ${PAIR} pair (4bit); the code panel uses Unsloth, Qwen's officially recommended fine-tuning framework. Qwen's own pretrain/trainer code is not public, so the pretrain step is continued pretraining on the base checkpoint.`,
      tags: ['pretraining', 'sft', 'dpo', 'unsloth', 'qwen'],
      refs: [
        {
          label: 'Unsloth · Fine-tune Qwen3.5',
          href: 'https://unsloth.ai/docs/models/qwen3.5/fine-tune',
        },
        { label: 'Qwen3.5-9B', href: 'https://huggingface.co/Qwen/Qwen3.5-9B' },
        {
          label: 'InstructGPT (Ouyang et al., 2022)',
          href: 'https://arxiv.org/abs/2203.02155',
        },
      ],
      code: CODE,
      notes: [
        'Continued pretraining: Unsloth does next-token on the Qwen base; Qwen\'s original pretraining code is not public, so this is the official framework\'s reproducible path',
        'SFT: Unsloth train_on_responses_only — only the assistant reply contributes to the loss; start from the base',
        'DPO: Unsloth patches TRL DPOTrainer; chosen / rejected, ref_model=None (frozen reference)',
        'Inference: Qwen chat template + Unsloth for_inference, generation stops at EOS. The left shows the real Qwen base/chat run',
      ],
      outputs: [
        'Qwen base → forced to 48 tokens, still writing',
        'Qwen chat → answers, then stops at EOS',
        'Unsloth DPO → chosen ↑ / rejected ↓',
        'Qwen: base keeps writing · chat stops',
      ],
    },
  },
};
