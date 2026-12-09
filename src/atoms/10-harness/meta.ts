import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'harness',
  num: '5.4',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 215,
  frames: [
    { from: 0, at: 30, lines: [1, 2, 5, 6] },
    { from: 90, at: 120, lines: [7, 8, 9, 10] },
    { from: 180, at: 215, lines: [11, 12, 13, 14] },
    { from: 245, at: 285, lines: [3, 15, 16, 17] },
  ],
  text: {
    zh: {
      title: 'Harness：模型循环的外壳',
      subtitle:
        '模型只负责提案；上下文、工具、权限、执行、观察、trace 和步数上限都由 harness 负责。以编码 agent 为例：读文件、跑测试、改代码。',
      tags: ['harness', 'agent loop', 'tool use', 'sandbox', 'trace'],
      refs: [
        { label: 'harnesswalk', href: 'https://github.com/vynci/harnesswalk' },
        {
          label: 'Anthropic · Building effective agents',
          href: 'https://www.anthropic.com/research/building-effective-agents',
        },
      ],
      code: `def run(task, tools, memory):
    messages = [{"role": "user", "content": task}]
    trace = []

    for step in range(1, MAX_STEPS + 1):         # bounded loop
        ctx = build_context(messages, tools)     # system + tools + memory
        proposal = model(ctx, tools=tools)       # propose, don't execute
        if proposal.is_final:
            return proposal.text
        call = proposal.tool_call                # e.g. run_tests()
        if not policy.allow(call):               # permission gate
            messages.append(denied(call))
            continue
        result = sandbox.execute(call)           # isolated run
        trace.record(step, call, result)         # event log
        messages.append(observe(result))         # observation -> context
    return "step budget exhausted"`,
      notes: [
        '任务先变成 messages；harness 把 system、工具、记忆和历史拼成这次请求的上下文',
        '模型只输出提案：文本或 tool_call；它不碰文件、不执行命令',
        '策略门先查权限和沙箱；通过后才在隔离环境里执行工具',
        'observation 写回上下文，事件进 trace；循环有步数上限，防止跑飞',
      ],
      outputs: [
        'task = "Fix the failing test in tests/test_auth.py"\nctx = system + tools(4) + memory + history',
        'proposal.tool_call = run_tests("tests/test_auth.py")\n→ 1 failed · test_login_redirect',
        'policy.allow = true (workspace write)\nresult = 1 failed, 4 passed',
        'trace = 4 events · step 2/8\nfinal = "Fixed redirect in auth.py; tests pass"',
      ],
    },
    en: {
      title: 'Harness: the shell around the loop',
      subtitle:
        'The model only proposes. The harness owns context, tools, permissions, execution, observation, trace, and the step budget. Example: a coding agent that reads files, runs tests, and edits code.',
      tags: ['harness', 'agent loop', 'tool use', 'sandbox', 'trace'],
      refs: [
        { label: 'harnesswalk', href: 'https://github.com/vynci/harnesswalk' },
        {
          label: 'Anthropic · Building effective agents',
          href: 'https://www.anthropic.com/research/building-effective-agents',
        },
      ],
      code: `def run(task, tools, memory):
    messages = [{"role": "user", "content": task}]
    trace = []

    for step in range(1, MAX_STEPS + 1):         # bounded loop
        ctx = build_context(messages, tools)     # system + tools + memory
        proposal = model(ctx, tools=tools)       # propose, don't execute
        if proposal.is_final:
            return proposal.text
        call = proposal.tool_call                # e.g. run_tests()
        if not policy.allow(call):               # permission gate
            messages.append(denied(call))
            continue
        result = sandbox.execute(call)           # isolated run
        trace.record(step, call, result)         # event log
        messages.append(observe(result))         # observation -> context
    return "step budget exhausted"`,
      notes: [
        "The task becomes messages; the harness assembles system, tools, memory, and history into this request's context",
        'The model only proposes: text or a tool_call. It never touches files or runs commands',
        'The policy gate checks permission and sandbox first; only then does the tool run in isolation',
        'The observation returns to context and events go to trace; a step budget keeps the loop bounded',
      ],
      outputs: [
        'task = "Fix the failing test in tests/test_auth.py"\nctx = system + tools(4) + memory + history',
        'proposal.tool_call = run_tests("tests/test_auth.py")\n→ 1 failed · test_login_redirect',
        'policy.allow = true (workspace write)\nresult = 1 failed, 4 passed',
        'trace = 4 events · step 2/8\nfinal = "Fixed redirect in auth.py; tests pass"',
      ],
    },
  },
};
