import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'workflow-vs-agent',
  num: '5.2',
  layout: 'figure',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 225,
  frames: [
    { from: 0, at: 60, lines: [] },
    { from: 90, at: 140, lines: [] },
    { from: 180, at: 225, lines: [] },
    { from: 250, at: 285, lines: [] },
  ],
  text: {
    zh: {
      title: '工作流 vs Agent：谁掌握控制流？',
      subtitle:
        '同一个模型、同一套工具，区别在于「谁决定下一步」。工作流把路径写死在代码里（链式 / 路由 / 并行 / 编排者）；Agent 让模型在循环里临场决定动作，路径在运行时才长出来。先找最简方案，再逐步加自主性。',
      tags: ['workflow', 'agent', 'control flow', 'orchestration', 'design'],
      refs: [
        {
          label: 'Anthropic · Building effective agents',
          href: 'https://www.anthropic.com/research/building-effective-agents',
        },
        {
          label: 'ReAct (Yao et al., 2022)',
          href: 'https://arxiv.org/abs/2210.03629',
        },
      ],
      code: '',
      notes: [
        '同一模型、同一套工具；差别只在谁掌握控制流——工作流由你的代码编排步骤，Agent 由模型在循环里决定下一步',
        '工作流：路径预先写死——链式、路由、并行、编排者-工作者；每步可测试、可缓存、可审计，但路径外的任务做不了',
        'Agent：模型在循环里临场选动作（ReAct），路径运行时才长出来；灵活但更贵更慢，错误会累积，需要 5.4 harness 的权限 / 步数 / trace 兜底',
        '先找最简方案：单次调用 → 工作流 → 只在任务开放、路径无法预定义时才上 Agent；能写死的就别交给模型',
      ],
    },
    en: {
      title: 'Workflow vs agent: who owns the control flow?',
      subtitle:
        'Same model, same tools — the only difference is who decides the next step. A workflow fixes the path in code (chaining / routing / parallelization / orchestrator); an agent lets the model choose actions in a loop, so the path only emerges at runtime. Start with the simplest thing, then add autonomy.',
      tags: ['workflow', 'agent', 'control flow', 'orchestration', 'design'],
      refs: [
        {
          label: 'Anthropic · Building effective agents',
          href: 'https://www.anthropic.com/research/building-effective-agents',
        },
        {
          label: 'ReAct (Yao et al., 2022)',
          href: 'https://arxiv.org/abs/2210.03629',
        },
      ],
      code: '',
      notes: [
        'Same model, same tools; the only difference is who owns the control flow — your code orchestrates a workflow, the model decides the next step in an agent loop',
        'Workflow: the path is fixed in code — chaining, routing, parallelization, orchestrator-workers; every step is testable, cacheable, auditable, but it cannot handle tasks outside the path',
        'Agent: the model picks actions on the fly in a loop (ReAct); the path emerges at runtime — flexible but slower and costlier, errors compound, so it needs the harness (5.4) for permissions, step budget, and trace',
        'Start with the simplest thing: single call → workflow → only reach for an agent when the task is open-ended and the path cannot be predefined; if you can write the path, do not hand it to the model',
      ],
    },
  },
};
