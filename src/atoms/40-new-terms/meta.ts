import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'new-terms',
  num: '7.3',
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
      title: '记新词的方法',
      subtitle:
        '新词每周都有，背定义不等于会用。用一张五格卡片把术语钉在结构上：定义 → 机制 → 它站在哪 → 一个真实例子 → 失败模式。拿本站的 MoE（3.8）和 RoPE（1.4）做示范，最后给出维护方法：主源、自己的话、复述、间隔复习、定义漂移时更新。',
      tags: ['学习方法', '术语卡片', 'MoE', 'RoPE'],
      refs: [
        { label: 'Qwen3.5-35B-A3B config', href: 'https://huggingface.co/Qwen/Qwen3.5-35B-A3B/blob/main/config.json' },
        { label: 'RoFormer (RoPE)', href: 'https://arxiv.org/abs/2104.09864' },
        { label: 'Spaced repetition', href: 'https://en.wikipedia.org/wiki/Spaced_repetition' },
      ],
      code: '',
      notes: [
        '术语是把手，不是知识。能背一句定义，和能在系统里定位它、举出真实例子、说出它什么时候坏，是三件事。',
        '一张卡只写五格：定义 / 机制 / 它站在哪 / 一个真实例子 / 失败模式。用自己的话写；写不出来，说明还没懂。',
        '示范 MoE（3.8）：router 在 256 个专家里选 top-8 + shared；Qwen3.5-35B-A3B 存 32.21B 专家、每 token 只激活 3.45B。失败：负载不均、路由坍塌、存储不等于计算。',
        '示范 RoPE（1.4）：旋转 Q/K，64/256 维、θ 1e7、262K 位置；失败：长度外推、部分旋转。维护：读主源 → 写卡 → 教回去 → 间隔复习 → 定义漂移时更新。',
      ],
    },
    en: {
      title: 'How to remember new terms',
      subtitle:
        'New terms arrive every week; reciting a definition is not knowing how to use it. Pin each term to a five-slot card: definition → mechanism → where it sits → one real example → failure mode. MoE (3.8) and RoPE (1.4) from this site are the worked examples. Then keep the cards alive: primary source, your own words, teach-back, spaced review, update when the definition drifts.',
      tags: ['learning method', 'term cards', 'MoE', 'RoPE'],
      refs: [
        { label: 'Qwen3.5-35B-A3B config', href: 'https://huggingface.co/Qwen/Qwen3.5-35B-A3B/blob/main/config.json' },
        { label: 'RoFormer (RoPE)', href: 'https://arxiv.org/abs/2104.09864' },
        { label: 'Spaced repetition', href: 'https://en.wikipedia.org/wiki/Spaced_repetition' },
      ],
      code: '',
      notes: [
        'A term is a handle, not knowledge. Reciting a definition, locating it in the stack, giving a real example, and saying when it breaks are three different skills.',
        'One card, five slots: definition / mechanism / where it sits / one real example / failure mode. Write it in your own words; if you cannot, you do not know it yet.',
        'Worked example MoE (3.8): the router picks top-8 of 256 experts plus a shared expert; Qwen3.5-35B-A3B stores 32.21B expert params but activates only 3.45B per token. Failures: load imbalance, routing collapse, storage ≠ compute.',
        'Worked example RoPE (1.4): rotate Q/K in 64/256 dims with theta 1e7 over 262K positions. Failures: length extrapolation, partial rotation. Maintain: primary source → card → teach-back → spaced review → update when the definition drifts.',
      ],
    },
  },
};
