import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'next-token',
  num: '0.2',
  durationInFrames: 300,
  fps: 30,
  frames: [
    { from: 0, at: 0, lines: [1] },
    { from: 55, at: 110, lines: [4] },
    { from: 130, at: 175, lines: [5] },
    { from: 200, at: 250, lines: [6] },
  ],
  text: {
    zh: {
      title: '预测下一个字',
      subtitle:
        '给定上下文，模型为每个候选 token 打分，取概率最高的接上去，再用新上下文预测下一个。',
      tags: ['LLM', '自回归', '采样'],
      refs: [
        { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
        { label: 'llm-viz (3D)', href: 'https://bbycroft.net/llm' },
      ],
      code: `prompt = "我最近经常感到头晕，可能是什么原因？"

for step in range(2):
    probs = softmax(model(prompt))   # 每个候选 token 的概率
    nxt = argmax(probs)              # 取最高（T>0 时按概率采样）
    prompt = prompt + nxt            # 接到末尾，再预测下一个`,
      notes: [
        '给一段上下文（MiniMind 官方示例）',
        '模型给每个候选打分 → softmax 概率',
        '取概率最高（T>0 时按概率采样）',
        '接到末尾，作为新上下文，循环',
      ],
      outputs: [
        "prompt = '我最近经常感到头晕，可能是什么原因？'",
        'P: 我 .19 / 最近 .11 / 今天 .08 / 用户 .02',
        "argmax → '我'",
        "'我最近经常感到头晕，可能是什么原因？我'   ↻ 继续预测",
      ],
    },
    en: {
      title: 'Predict the next token',
      subtitle:
        'Given a context, the model scores every candidate token, turns the scores into probabilities, picks one, appends it, and predicts again.',
      tags: ['LLM', 'autoregressive', 'sampling'],
      refs: [
        { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
        { label: 'llm-viz (3D)', href: 'https://bbycroft.net/llm' },
      ],
      code: `prompt = "The capital of France is"

for step in range(2):
    probs = softmax(model(prompt))   # probability for each token
    nxt = argmax(probs)              # or sample when T > 0
    prompt = prompt + nxt            # append and predict again`,
      notes: [
        'Give the model a context',
        'Score every candidate → softmax probabilities',
        'Take the highest (or sample when T > 0)',
        'Append it, feed the new context back — repeat',
      ],
      outputs: [
        "prompt = 'The capital of France is'",
        'P: Paris .82 / London .06 / Lyon .03 / a .02',
        "argmax → 'Paris'",
        "'The capital of France is Paris'   ↻ keep predicting",
      ],
    },
  },
};
