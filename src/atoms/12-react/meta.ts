import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'react',
  num: '5.3',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [1, 2, 3, 4, 6, 7] },
    { from: 90, at: 130, lines: [8, 9] },
    { from: 175, at: 215, lines: [12, 13, 14] },
    { from: 245, at: 285, lines: [10, 11, 15] },
  ],
  text: {
    zh: {
      title: 'Agent / ReAct：边想边做',
      subtitle:
        'ReAct 把推理和动作交织起来：模型先写一段 Thought，再把选择落成一个 Action；宿主执行后把 Observation 写回，下一轮 Thought 基于它继续，直到给出 Final Answer。',
      tags: ['agent', 'react', 'reasoning', 'tool use', 'loop'],
      refs: [
        {
          label: 'ReAct (Yao et al., 2022)',
          href: 'https://arxiv.org/abs/2210.03629',
        },
        {
          label: 'Anthropic · Building effective agents',
          href: 'https://www.anthropic.com/research/building-effective-agents',
        },
      ],
      code: `REACT = """Loop: Thought -> Action -> Observation, repeat.
Thought: reason about what to do next.
Action: one tool call, e.g. run_tests(path=...).
Observation: the tool result comes back here."""

def agent(task, tools, max_steps=8):
    transcript = [REACT, f"Task: {task}"]
    for step in range(max_steps):
        out = model(transcript)          # Thought + Action
        if out.startswith("Final Answer:"):
            return out                   # model decides it's done
        transcript.append(out)
        obs = tools.run(parse_action(out))   # host runs it
        transcript.append(f"Observation: {obs}")
    return "max steps reached"`,
      notes: [
        'ReAct 的约定：把推理写成 Thought，把动作写成 Action，工具结果回填 Observation，如此循环',
        '模型先给出可读的 Thought（为什么这么做），再把选择落成一个 Action；它只提案，不执行',
        '宿主执行 Action，把 Observation 写回 transcript；下一轮 Thought 基于新观察继续推理',
        '模型输出 Final Answer 时循环结束；承载上下文、执行、权限与 trace 的这个循环，就是 5.4 的 harness',
      ],
      outputs: [
        `REACT format loaded
transcript = [REACT, "Task: fix the failing test…"]`,
        `Thought: Run the tests first to see the failure.
Action: run_tests(path="tests/test_auth.py")`,
        `Observation: ImportError: cannot import 'parse_token'
Thought: The name is wrong; check auth.py.
Action: read_file(path="auth.py")`,
        `Observation: def parse_token_str(...)
Final Answer: rename the import → 5 passed`,
      ],
    },
    en: {
      title: 'Agent / ReAct: think, act, repeat',
      subtitle:
        'ReAct interleaves reasoning and action: the model writes a Thought, turns it into an Action; the host runs it and writes the Observation back; the next Thought builds on that, until a Final Answer ends the loop.',
      tags: ['agent', 'react', 'reasoning', 'tool use', 'loop'],
      refs: [
        {
          label: 'ReAct (Yao et al., 2022)',
          href: 'https://arxiv.org/abs/2210.03629',
        },
        {
          label: 'Anthropic · Building effective agents',
          href: 'https://www.anthropic.com/research/building-effective-agents',
        },
      ],
      code: `REACT = """Loop: Thought -> Action -> Observation, repeat.
Thought: reason about what to do next.
Action: one tool call, e.g. run_tests(path=...).
Observation: the tool result comes back here."""

def agent(task, tools, max_steps=8):
    transcript = [REACT, f"Task: {task}"]
    for step in range(max_steps):
        out = model(transcript)          # Thought + Action
        if out.startswith("Final Answer:"):
            return out                   # model decides it's done
        transcript.append(out)
        obs = tools.run(parse_action(out))   # host runs it
        transcript.append(f"Observation: {obs}")
    return "max steps reached"`,
      notes: [
        'The ReAct convention: write reasoning as a Thought, the choice as an Action, and feed tool results back as Observations, in a loop',
        'The model first states a readable Thought (why), then commits to an Action; it only proposes, it does not execute',
        'The host runs the Action and writes the Observation back into the transcript; the next Thought reasons over the new observation',
        'The loop ends when the model emits a Final Answer; the loop that owns context, execution, permissions, and trace is the harness in 5.4',
      ],
      outputs: [
        `REACT format loaded
transcript = [REACT, "Task: fix the failing test…"]`,
        `Thought: Run the tests first to see the failure.
Action: run_tests(path="tests/test_auth.py")`,
        `Observation: ImportError: cannot import 'parse_token'
Thought: The name is wrong; check auth.py.
Action: read_file(path="auth.py")`,
        `Observation: def parse_token_str(...)
Final Answer: rename the import → 5 passed`,
      ],
    },
  },
};
