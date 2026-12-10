import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'base-instruct',
  num: '3.6',
  layout: 'figure',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [] },
    { from: 90, at: 140, lines: [] },
    { from: 180, at: 225, lines: [] },
    { from: 250, at: 285, lines: [] },
  ],
  text: {
    zh: {
      title: '预训练 → 微调 → 对齐：Base 与 Instruct/Chat',
      subtitle:
        '预训练用海量原始文本学「预测下一个 token」，得到 base；再做 SFT（指令微调）+ 偏好对齐（RLHF/DPO），得到会按指令回答的 instruct/chat。chat 模型还靠对话模板区分 system / user / assistant——工具调用就靠这套「按格式输出、到点停」。',
      tags: ['pretraining', 'sft', 'instruct', 'chat', 'alignment'],
      refs: [
        {
          label: 'InstructGPT (Ouyang et al., 2022)',
          href: 'https://arxiv.org/abs/2203.02155',
        },
      ],
      code: '',
      notes: [
        '预训练（pretrain）：在海量原始文本上做「预测下一个 token」，得到 base——它只会续写，不「回答问题」也不知何时停',
        '微调 / SFT：用「指令 → 回答」成对数据继续训练，教模型按指令作答、到点停；这一步把 base 变成 instruct',
        '对齐（RLHF / DPO）：再用人类偏好 / 反馈调一次，让回答更有用、更安全；chat 模型再用对话模板区分 system / user / assistant',
        '结果对比：base 续写 vs chat 按指令停；工具调用（JSON schema + 到点停）正依赖这条链路，所以 agent 一定用 instruct / chat',
      ],
    },
    en: {
      title: 'Pretraining → fine-tuning → alignment: base & instruct/chat',
      subtitle:
        'Pretraining learns "predict the next token" on massive raw text, giving a base model; then SFT (instruction tuning) + preference alignment (RLHF/DPO) turn it into an instruct/chat model that answers as told. Chat models also use a template to separate system / user / assistant — and tool calling relies on exactly this "output in a format, stop when done".',
      tags: ['pretraining', 'sft', 'instruct', 'chat', 'alignment'],
      refs: [
        {
          label: 'InstructGPT (Ouyang et al., 2022)',
          href: 'https://arxiv.org/abs/2203.02155',
        },
      ],
      code: '',
      notes: [
        'Pretraining: "predict the next token" on massive raw text, giving a base model — it only continues text; it does not "answer" and does not know when to stop',
        'Fine-tuning / SFT: keep training on (instruction → response) pairs, teaching the model to answer as instructed and stop; this turns base into instruct',
        'Alignment (RLHF / DPO): train once more on human preferences / feedback to make answers more helpful and safe; chat models then use a template to separate system / user / assistant',
        'Result: base continues vs chat answers-and-stops. Tool calling (JSON schema + stop) rides this pipeline, so an agent always uses an instruct/chat model',
      ],
    },
  },
};
