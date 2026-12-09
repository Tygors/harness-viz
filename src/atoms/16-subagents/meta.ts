import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'subagents',
  num: '5.7',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [1, 2] },
    { from: 90, at: 140, lines: [4, 5, 7, 8, 9] },
    { from: 180, at: 225, lines: [10, 11] },
    { from: 250, at: 285, lines: [13, 14] },
  ],
  text: {
    zh: {
      title: '子代理 / 多智能体：拆上下文',
      subtitle:
        '一个 agent 的上下文和注意力都有限。子代理把任务拆出去，各自用隔离、精简的上下文和工具干活，只把摘要交回主 agent——主上下文保持干净，同时能并行。',
      tags: ['subagent', 'multi-agent', 'a2a', 'context engineering', 'orchestrator'],
      refs: [
        {
          label: 'Anthropic · Building effective agents',
          href: 'https://www.anthropic.com/research/building-effective-agents',
        },
        {
          label: 'MCP（对照：agent ↔ tool）',
          href: 'https://modelcontextprotocol.io/introduction',
        },
      ],
      code: `# 主 agent 只保留计划 + 摘要；细节下沉到子代理，主上下文不被撑爆
main_ctx = [system_prompt, task]

plan = model(main_ctx).decompose()        # e.g. ["research", "write", "verify"]
summaries = {}

for name in plan:
    # 子代理：全新隔离的上下文 + 只给这个子任务需要的工具
    sub = SubAgent(task=name, tools=tools_for(name))
    out = sub.run(max_steps=8)             # 它自己的 ReAct 循环
    summaries[name] = out.summary          # 只回摘要，不回整段 transcript

final = model(main_ctx + list(summaries.values()))
return final.text`,
      notes: [
        '单个 agent 的上下文有限：任务一长就臃肿、跑偏、被无关细节稀释。子代理把工作拆开，让每个上下文只装它该看的——这就是「上下文工程」',
        '主 agent（orchestrator）拆解任务，为每个子任务 spawn 一个子代理：它拿到全新、隔离的上下文，只配这个子任务需要的工具',
        '子代理并行跑各自的多步循环（ReAct），主上下文全程干净；交回来的只是压缩后的摘要，不是整段 transcript',
        '多智能体形态：orchestrator-workers / 流水线 / 并行 / 互相验证；A2A 管 agent↔agent，MCP 管 agent↔tool；换来并行与隔离，代价是协调、延迟与成本',
      ],
      outputs: [
        'main_ctx = [system, task]\ncontext stays small',
        'plan = ["research", "write", "verify"]\nspawn 3 isolated subagents',
        'sub.run() ×3 (parallel)\n→ summaries (not transcripts)',
        'final = model(main_ctx + summaries)\nA2A: agent↔agent · MCP: agent↔tool',
      ],
    },
    en: {
      title: 'Subagents / multi-agent: splitting context',
      subtitle:
        'An agent has limited context and attention. Subagents take work elsewhere, each with an isolated, focused context and tools, and return just a summary to the main agent — the main context stays clean, and work runs in parallel.',
      tags: ['subagent', 'multi-agent', 'a2a', 'context engineering', 'orchestrator'],
      refs: [
        {
          label: 'Anthropic · Building effective agents',
          href: 'https://www.anthropic.com/research/building-effective-agents',
        },
        {
          label: 'MCP (for contrast: agent ↔ tool)',
          href: 'https://modelcontextprotocol.io/introduction',
        },
      ],
      code: `# the main agent keeps only the plan + summaries; detail sinks into subagents
main_ctx = [system_prompt, task]

plan = model(main_ctx).decompose()        # e.g. ["research", "write", "verify"]
summaries = {}

for name in plan:
    # a subagent: a fresh, isolated context + only the tools this subtask needs
    sub = SubAgent(task=name, tools=tools_for(name))
    out = sub.run(max_steps=8)             # its own ReAct loop
    summaries[name] = out.summary          # return a summary, not the transcript

final = model(main_ctx + list(summaries.values()))
return final.text`,
      notes: [
        'A single agent has a finite context: as the task grows it bloats, drifts, and gets diluted by irrelevant detail. Subagents split the work so each context holds only what it should — that is context engineering',
        'The orchestrator decomposes the task and spawns a subagent per subtask: it gets a fresh, isolated context and only the tools that subtask needs',
        'Subagents run their own multi-step loops (ReAct) in parallel while the main context stays clean; each returns only a compressed summary, not the full transcript',
        'Multi-agent shapes: orchestrator-workers, pipeline, parallel, cross-verification; A2A is agent↔agent, MCP is agent↔tool. You gain parallelism and isolation; you pay in coordination, latency, and cost',
      ],
      outputs: [
        'main_ctx = [system, task]\ncontext stays small',
        'plan = ["research", "write", "verify"]\nspawn 3 isolated subagents',
        'sub.run() ×3 (parallel)\n→ summaries (not transcripts)',
        'final = model(main_ctx + summaries)\nA2A: agent↔agent · MCP: agent↔tool',
      ],
    },
  },
};
