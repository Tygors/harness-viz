import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'workflow-vs-agent',
  num: '5.2',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 225,
  frames: [
    { from: 0, at: 60, lines: [1, 2] },
    { from: 90, at: 140, lines: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] },
    { from: 180, at: 225, lines: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26] },
    { from: 250, at: 285, lines: [28, 29] },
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
      code: `# 同一个模型、同一套工具；差别只在控制流
model = LLM(); tools = [search, read_file, run_tests]

# 工作流：路径写死在你的代码里（固定 DAG）
def handle_ticket(text):
    info = model.extract(text, schema=Ticket)      # 叶子调用
    if info.category == "billing":
        reply = model.write_reply(info, tone="billing")
    elif info.category == "bug":
        logs = tools.read_file(info.path)
        reply = model.write_reply(info, logs=logs)
    else:
        reply = model.write_reply(info, tone="general")
    return model.polish(reply)                     # 固定收口

# Agent：路径由模型在循环里决定（loop + tools）
def run_agent(task, budget=8):
    messages = [{"role": "user", "content": task}]
    for step in range(budget):
        out = model.chat(messages, tools=tools)     # 模型提案
        if out.stop_reason != "tool_use":
            return out.text
        for call in out.tool_calls:                 # 宿主执行
            result = tools[call.name](**call.args)
            messages.append(tool_result(call.id, result))
    raise BudgetExceeded                            # harness 兜底

# 先找最简方案：单次调用 → 工作流 → 才能考虑 Agent
# Agent 需要 5.4：权限门 · 步数上限 · trace`,
      notes: [
        '同一模型、同一套工具；差别只在谁掌握控制流——工作流由你的代码编排步骤，Agent 由模型在循环里决定下一步',
        '工作流：路径预先写死——链式、路由、并行、编排者-工作者；每步可测试、可缓存、可审计，但路径外的任务做不了',
        'Agent：模型在循环里临场选动作（ReAct），路径运行时才长出来；灵活但更贵更慢，错误会累积，需要 5.4 harness 的权限 / 步数 / trace 兜底',
        '先找最简方案：单次调用 → 工作流 → 只在任务开放、路径无法预定义时才上 Agent；能写死的就别交给模型',
      ],
      outputs: [
        'model + tools 不变\n换的是控制流：code ↔ model',
        'workflow: 3 branches, 0 loops\n每一步可测试 / 缓存 / 审计',
        'agent: ≤8 steps, stop on text\ntool_result → messages → 下一轮提案',
        'default: workflow\nopen-ended → agent + 5.4 护栏',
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
      code: `# same model, same tools; only the control flow differs
model = LLM(); tools = [search, read_file, run_tests]

# WORKFLOW: your code owns the path (a fixed DAG)
def handle_ticket(text):
    info = model.extract(text, schema=Ticket)      # leaf call
    if info.category == "billing":
        reply = model.write_reply(info, tone="billing")
    elif info.category == "bug":
        logs = tools.read_file(info.path)
        reply = model.write_reply(info, logs=logs)
    else:
        reply = model.write_reply(info, tone="general")
    return model.polish(reply)                     # fixed compose

# AGENT: the model owns the path (loop + tools)
def run_agent(task, budget=8):
    messages = [{"role": "user", "content": task}]
    for step in range(budget):
        out = model.chat(messages, tools=tools)     # propose
        if out.stop_reason != "tool_use":
            return out.text
        for call in out.tool_calls:                 # host executes
            result = tools[call.name](**call.args)
            messages.append(tool_result(call.id, result))
    raise BudgetExceeded                            # harness guard

# start with the simplest: single call → workflow → agent
# an agent needs 5.4: policy gate · step budget · trace`,
      notes: [
        'Same model, same tools; the only difference is who owns the control flow — your code orchestrates a workflow, the model decides the next step in an agent loop',
        'Workflow: the path is fixed in code — chaining, routing, parallelization, orchestrator-workers; every step is testable, cacheable, auditable, but it cannot handle tasks outside the path',
        'Agent: the model picks actions on the fly in a loop (ReAct); the path emerges at runtime — flexible but slower and costlier, errors compound, so it needs the harness (5.4) for permissions, step budget, and trace',
        'Start with the simplest thing: single call → workflow → only reach for an agent when the task is open-ended and the path cannot be predefined; if you can write the path, do not hand it to the model',
      ],
      outputs: [
        'model + tools are the same\nthe control flow is what changes: code ↔ model',
        'workflow: 3 branches, 0 loops\nevery step is testable / cacheable / auditable',
        'agent: ≤8 steps, stop on text\ntool_result → messages → next proposal',
        'default: workflow\nopen-ended → agent + 5.4 guardrails',
      ],
    },
  },
};
