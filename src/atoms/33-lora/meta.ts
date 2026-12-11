import lora from '../../data/lora.json';
import type { AtomDef } from '../types';

type Test = { lang: string; src: string; before: string; after: string };
type Data = {
  model: string;
  device: string;
  params: number;
  trainable: number;
  trainable_share: number;
  lora: { r: number; alpha: number; dropout: number; target_modules: string };
  steps: number;
  lr: number;
  seconds: number;
  losses: number[];
  adapter_bytes: number;
  tests: Test[];
};
const DATA = lora as unknown as Data;

const fmt = (n: number) => Math.round(n).toLocaleString();
const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
const first = DATA.losses[0];
const last = DATA.losses[DATA.losses.length - 1];
const minLoss = Math.min(...DATA.losses);

const CODE = `from peft import LoraConfig, get_peft_model
from transformers import AutoModelForCausalLM, AutoTokenizer

base = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3.5-0.8B-Base", dtype=torch.float16)
for p in base.parameters():
    p.requires_grad = False          # freeze 752M params

cfg = LoraConfig(
    r=8, lora_alpha=16, lora_dropout=0.05,
    target_modules="all-linear",     # A/B on every Linear
)
model = get_peft_model(base, cfg)    # 5.41M trainable = 0.72%

# train 60 steps on 20 bilingual polite-rewrite pairs
# loss 1.6712 -> 0.1687; 17.7 s on GPU

model.save_pretrained("lora-adapter")   # 21.7 MB
# base stays 1.75 GB; load base + adapter to serve`;

export const def: AtomDef = {
  slug: 'lora',
  num: '4.8',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [4, 6, 7] },
    { from: 90, at: 140, lines: [9, 10, 11, 12, 13] },
    { from: 180, at: 225, lines: [15, 16, 18] },
    { from: 250, at: 300, lines: [18, 19] },
  ],
  text: {
    zh: {
      title: 'LoRA：不重训整模，只训练小补丁',
      subtitle:
        `全量微调要更新 ${fmt(DATA.params)} 个参数；LoRA 冻结基座，只训练每个 Linear 上的低秩 A/B。真实 Qwen3.5-0.8B-Base：可训练 ${fmt(DATA.trainable)}（${pct(DATA.trainable_share)}），adapter ${(DATA.adapter_bytes / 1e6).toFixed(1)} MB，60 步 loss ${first} → ${last}。`,
      tags: ['LoRA', 'PEFT', 'fine-tuning', 'adapter', 'Qwen3.5'],
      refs: [
        { label: 'LoRA (Hu et al., 2021)', href: 'https://arxiv.org/abs/2106.09685' },
        { label: 'PEFT (GitHub)', href: 'https://github.com/huggingface/peft' },
        { label: 'Qwen3.5-0.8B-Base (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-0.8B-Base' },
      ],
      code: CODE,
      notes: [
        `全量微调把 ${fmt(DATA.params)} 个参数全部更新，优化器状态按 16 B/参数算就是十几 GB。LoRA 换一个假设：任务适配只需要低秩更新 ΔW = BA，把基座 W 冻结，只训练 A、B。`,
        `真实配置 r=${DATA.lora.r}、alpha=${DATA.lora.alpha}、dropout=${DATA.lora.dropout}、target_modules="${DATA.lora.target_modules}"。可训练 ${fmt(DATA.trainable)} / ${fmt(DATA.params)} = ${pct(DATA.trainable_share)}；adapter 落盘只有 ${(DATA.adapter_bytes / 1e6).toFixed(1)} MB，基座仍 ${(DATA.params * 2 / 1e9).toFixed(2)} GB。`,
        `训练是 20 对中英“把话说礼貌”的样本、60 步、lr ${DATA.lr}，真实 loss ${first} → ${last}（最低 ${minLoss}），耗时 ${DATA.seconds.toFixed(1)} s。看下面同一句的 before/after：基座是直球，adapter 学会了礼貌句式。`,
        `部署时加载基座 + adapter，adapter 可以按任务热插拔：一个基座挂多个 LoRA（客服 / 代码 / 语气）。代价是适配容量有限、r 太小会欠拟合；它不是“重训一个模型”，是“给同一个模型加可替换的技能补丁”。`,
      ],
      outputs: [
        `base ${fmt(DATA.params)} params frozen · ${(DATA.params * 2 / 1e9).toFixed(2)} GB fp16`,
        `LoRA r${DATA.lora.r} · trainable ${fmt(DATA.trainable)} · ${pct(DATA.trainable_share)} · adapter ${(DATA.adapter_bytes / 1e6).toFixed(1)} MB`,
        `60 steps · loss ${first} → ${last} · min ${minLoss} · ${DATA.seconds.toFixed(1)} s`,
        `serve: base + adapter · swap adapters per task · base unchanged`,
      ],
    },
    en: {
      title: 'LoRA: train a small patch, not the whole model',
      subtitle:
        `Full fine-tuning updates all ${fmt(DATA.params)} parameters; LoRA freezes the base and trains low-rank A/B matrices on each Linear. Real Qwen3.5-0.8B-Base: ${fmt(DATA.trainable)} trainable (${pct(DATA.trainable_share)}), a ${(DATA.adapter_bytes / 1e6).toFixed(1)} MB adapter, 60 steps, loss ${first} → ${last}.`,
      tags: ['LoRA', 'PEFT', 'fine-tuning', 'adapter', 'Qwen3.5'],
      refs: [
        { label: 'LoRA (Hu et al., 2021)', href: 'https://arxiv.org/abs/2106.09685' },
        { label: 'PEFT (GitHub)', href: 'https://github.com/huggingface/peft' },
        { label: 'Qwen3.5-0.8B-Base (HF)', href: 'https://huggingface.co/Qwen/Qwen3.5-0.8B-Base' },
      ],
      code: CODE,
      notes: [
        `Full fine-tuning updates all ${fmt(DATA.params)} parameters; with 16 B/param of optimizer state that is tens of GB. LoRA changes the assumption: adaptation is a low-rank update ΔW = BA, so freeze W and train only A and B.`,
        `Real config r=${DATA.lora.r}, alpha=${DATA.lora.alpha}, dropout=${DATA.lora.dropout}, target_modules="${DATA.lora.target_modules}". Trainable ${fmt(DATA.trainable)} / ${fmt(DATA.params)} = ${pct(DATA.trainable_share)}; the saved adapter is only ${(DATA.adapter_bytes / 1e6).toFixed(1)} MB while the base stays ${(DATA.params * 2 / 1e9).toFixed(2)} GB.`,
        `Training: 20 bilingual "make it polite" pairs, 60 steps, lr ${DATA.lr}. Real loss ${first} → ${last} (min ${minLoss}) in ${DATA.seconds.toFixed(1)} s. Look at before/after on the same sentence: the base is blunt, the adapter learns a polite frame.`,
        `At serve time load base + adapter; adapters are hot-swappable per task: one base, many LoRAs (support / code / tone). The trade-off is limited capacity and underfitting at small r. It is not retraining a model; it is adding a replaceable skill patch to one model.`,
      ],
      outputs: [
        `base ${fmt(DATA.params)} params frozen · ${(DATA.params * 2 / 1e9).toFixed(2)} GB fp16`,
        `LoRA r${DATA.lora.r} · trainable ${fmt(DATA.trainable)} · ${pct(DATA.trainable_share)} · adapter ${(DATA.adapter_bytes / 1e6).toFixed(1)} MB`,
        `60 steps · loss ${first} → ${last} · min ${minLoss} · ${DATA.seconds.toFixed(1)} s`,
        `serve: base + adapter · swap adapters per task · base unchanged`,
      ],
    },
  },
};
