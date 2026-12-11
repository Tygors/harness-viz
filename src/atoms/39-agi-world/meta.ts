import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'agi-world',
  num: '7.2',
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
      title: 'AGI、具身与世界模型',
      subtitle:
        'AGI 不是一个开关，而是一组定义之争：广度、自主性、泛化、具身，各自都有不同的门槛。这一页把术语拆开，再看两类闭环——具身智能的感知-行动，世界模型的预测-规划——最后给出「什么才算证据」的清单。别用 demo 当结论；分数也要按 7.1 的条件读。',
      tags: ['AGI', '具身智能', '世界模型', '能力边界'],
      refs: [
        { label: 'ARC-AGI (Chollet)', href: 'https://arcprize.org/' },
        { label: 'Levels of AGI (Morris et al.)', href: 'https://arxiv.org/abs/2311.02462' },
        { label: 'Stanford AI Index', href: 'https://aiindex.stanford.edu/report/' },
        { label: 'A Path Towards Autonomous Machine Intelligence (LeCun)', href: 'https://openreview.net/forum?id=BZ5a1r-kVsf' },
      ],
      code: '',
      notes: [
        '先把「智能」拆成两个轴：任务广度（窄 → 广）和自主性 / 时间跨度（一次回答 → 长期自己推进）。ANI、AGI、ASI 是同一条谱上的标签，不是三个开关。',
        '具身智能不是「模型 + 机器人」的拼接：世界 → 传感器 → 策略 → 执行器 → 世界改变，闭环才叫具身；sim2real、安全与延迟都在闭环里。',
        '世界模型学的是 p(sₜ₊₁ | sₜ, aₜ)：先在想象里 rollout 再行动，能帮规划，也会累积误差；视频生成（6.3）和自回归（2.4）是它的近亲，不等于可用。',
        '证据清单：新任务不重训、长时程自主、跨领域迁移、安全与可验证。benchmark 只是代理（ARC-AGI / OSWorld / 具身仿真），读分数要带 CI、污染与 harness（7.1）；时间表不要当事实。',
      ],
    },
    en: {
      title: 'AGI, embodiment, and world models',
      subtitle:
        'AGI is not a switch; it is a family of definitions — breadth, autonomy, generalization, embodiment each with a different bar. This page separates the terms, then looks at two loops: perception–action for embodied AI and prediction–planning for world models. It ends with an evidence checklist. Do not read demos as conclusions, and read scores under the conditions of 7.1.',
      tags: ['AGI', 'embodiment', 'world models', 'capability limits'],
      refs: [
        { label: 'ARC-AGI (Chollet)', href: 'https://arcprize.org/' },
        { label: 'Levels of AGI (Morris et al.)', href: 'https://arxiv.org/abs/2311.02462' },
        { label: 'Stanford AI Index', href: 'https://aiindex.stanford.edu/report/' },
        { label: 'A Path Towards Autonomous Machine Intelligence (LeCun)', href: 'https://openreview.net/forum?id=BZ5a1r-kVsf' },
      ],
      code: '',
      notes: [
        'Split “intelligence” into two axes: task breadth (narrow → broad) and autonomy / horizon (one answer → long-running self-direction). ANI, AGI, and ASI are labels on that spectrum, not three switches.',
        'Embodied AI is not “a model plus a robot”: world → sensors → policy → actuators → world changed. The closed loop is what makes it embodied; sim2real, safety, and latency live inside that loop.',
        'A world model learns p(sₜ₊₁ | sₜ, aₜ): imagine a rollout first, then act. It helps planning and compounds error. Video generation (6.3) and autoregression (2.4) are relatives, not proof of usability.',
        'Evidence checklist: new tasks without retraining, long-horizon autonomy, cross-domain transfer, safety and verifiability. Benchmarks are proxies (ARC-AGI / OSWorld / embodied sims); read scores with CI, contamination, and the harness (7.1). Timelines are not facts.',
      ],
    },
  },
};
