import type { AtomMeta } from '../types';

export const meta: AtomMeta = {
  slug: 'next-token',
  num: '0.2',
  title: '预测下一个字',
  subtitle:
    '给定上下文，模型为每个候选 token 打分，取概率最高的接上去，再用新上下文预测下一个。',
  durationInFrames: 300,
  fps: 30,
  outputs: [
    "en = 'The capital of France is'\nzh = '中国的首都是'",
    'P: Paris .82 / London .06 / Lyon .03 / a .02\nP: 北京 .88 / 上海 .05 / 广州 .02 / 中国 .01',
    "argmax → 'Paris'   |   '北京'",
    "'The capital of France is Paris'\n'中国的首都是北京'   ↻ 继续预测",
  ],
  tags: ['LLM', '自回归', '采样'],
  refs: [
    { label: 'Transformer Explainer', href: 'https://poloclub.github.io/transformer-explainer/' },
    { label: 'llm-viz (3D)', href: 'https://bbycroft.net/llm' },
  ],
  code: `contexts = {
    "en": "The capital of France is",
    "zh": "中国的首都是",
}

for lang, prompt in contexts.items():
    for step in range(2):
        probs = softmax(model(prompt))   # 每个候选 token 的概率
        nxt = argmax(probs)              # 取最高（T>0 时按概率采样）
        prompt = prompt + nxt            # 接到末尾，再预测下一个`,
  steps: [
    { from: 0, at: 0, lines: [1, 2, 3, 4], note: '给一段上下文（EN / 中文）' },
    { from: 55, at: 110, lines: [8], note: '模型给每个候选打分 → softmax 概率' },
    { from: 130, at: 175, lines: [9], note: '取概率最高（T>0 时按概率采样）' },
    { from: 200, at: 250, lines: [10], note: '接到末尾，作为新上下文，循环' },
  ],
};
