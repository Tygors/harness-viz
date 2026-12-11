import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'vibe-coding',
  num: '5.8',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [1, 2] },
    { from: 90, at: 140, lines: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] },
    { from: 180, at: 225, lines: [19, 20, 21] },
    { from: 250, at: 285, lines: [22, 23, 24, 25] },
  ],
  text: {
    zh: {
      title: 'Vibe Coding：说需求，看效果',
      subtitle:
        'Vibe Coding 把「写代码」交给 agent：你用自然语言描述意图，它改代码、跑起来，你看行为对不对再继续——重点从逐行读 diff 转向看结果。它靠 Ch5 的整套 harness（工具 / MCP / skills / 子代理）才成立，也必须保留测试、沙箱、版本控制这些护栏。',
      tags: ['vibe coding', 'agent', 'harness', 'guardrails', 'practice'],
      refs: [
        {
          label: 'Anthropic · Building effective agents',
          href: 'https://www.anthropic.com/research/building-effective-agents',
        },
      ],
      code: `# Vibe Coding 是一套 coding harness，不是自动补全
tools = [read_file, write_file, run_tests]

def coding_loop(intent, repo, budget=8):
    messages = [system("Edit the repo. Run tests after each change."),
                user(intent)]
    for step in range(budget):
        out = model.chat(messages, tools=tools)     # 模型提案
        if out.stop_reason != "tool_use":
            return out.text
        for call in out.tool_calls:
            if not policy.allow(call, repo):        # 沙箱 + 路径检查
                messages.append(tool_error(call.id, "denied"))
                continue
            result = tools[call.name](**call.args)  # 宿主执行
            messages.append(tool_result(call.id, result))
    raise BudgetExceeded

# 护栏：测试、沙箱、版本控制、人工 review
run = coding_loop("Fix the failing auth test", repo)
assert run_tests(repo).returncode == 0
diff = git.diff(repo)
if touches_critical_path(diff):
    require_human_review(diff)
git.commit(diff)  # 只有测试通过才提交`,
      notes: [
        'Vibe Coding：把写代码交给 agent——你描述意图，它改代码、跑起来，你看行为对不对再继续，而不是逐行抠 diff',
        '这个循环靠整套 harness：工具执行、沙箱与权限、MCP / skills 接能力、子代理并行——正是 5.1–5.7 叠起来的东西',
        '适合原型、探索、一次性脚本、UI 微调；生产 / 安全 / 关键路径上要当心：错误会悄悄进库',
        '不是不要工程纪律：留测试、沙箱、版本控制、小步 diff，关键路径仍要读；vibe 的是速度，不是责任心',
      ],
      outputs: [
        'tools: read_file / write_file / run_tests\nnothing else is added; this is still a harness',
        '≤8 steps; policy checks every call\ntool_result → messages → next proposal',
        'after the loop: run_tests(repo).returncode == 0\nbehavior is the first gate',
        'diff → critical path? human review\ngit.commit only when tests are green',
      ],
    },
    en: {
      title: 'Vibe coding: say it, watch it',
      subtitle:
        'Vibe coding hands the coding to an agent: you describe intent in natural language, it edits and runs the code, you watch whether the behavior is right and keep describing — the focus shifts from reading every diff to watching results. It only works on the Ch5 harness (tools / MCP / skills / subagents), and it still needs guardrails: tests, sandbox, version control.',
      tags: ['vibe coding', 'agent', 'harness', 'guardrails', 'practice'],
      refs: [
        {
          label: 'Anthropic · Building effective agents',
          href: 'https://www.anthropic.com/research/building-effective-agents',
        },
      ],
      code: `# vibe coding is a coding harness, not autocomplete
tools = [read_file, write_file, run_tests]

def coding_loop(intent, repo, budget=8):
    messages = [system("Edit the repo. Run tests after each change."),
                user(intent)]
    for step in range(budget):
        out = model.chat(messages, tools=tools)     # propose
        if out.stop_reason != "tool_use":
            return out.text
        for call in out.tool_calls:
            if not policy.allow(call, repo):        # sandbox + paths
                messages.append(tool_error(call.id, "denied"))
                continue
            result = tools[call.name](**call.args)  # host executes
            messages.append(tool_result(call.id, result))
    raise BudgetExceeded

# guardrails: tests, sandbox, VCS, human review
run = coding_loop("Fix the failing auth test", repo)
assert run_tests(repo).returncode == 0
diff = git.diff(repo)
if touches_critical_path(diff):
    require_human_review(diff)
git.commit(diff)  # only after tests pass`,
      notes: [
        'Vibe coding: hand the coding to an agent — you describe intent, it edits and runs the code, you watch whether the behavior is right and keep describing, instead of poring over every diff',
        'The loop rides the whole harness: tool execution, sandbox and permissions, MCP / skills for capabilities, subagents for parallelism — exactly 5.1–5.7 stacked up',
        'Great for prototypes, exploration, throwaway scripts, UI tweaks; be careful on production / security / critical paths, where bugs slip into the repo quietly',
        'Not an excuse to drop engineering discipline: keep tests, sandbox, version control, small diffs, and still read the critical paths; vibe the speed, not the responsibility',
      ],
      outputs: [
        'tools: read_file / write_file / run_tests\nnothing else is added; this is still a harness',
        '≤8 steps; policy checks every call\ntool_result → messages → next proposal',
        'after the loop: run_tests(repo).returncode == 0\nbehavior is the first gate',
        'diff → critical path? human review\ngit.commit only when tests are green',
      ],
    },
  },
};
