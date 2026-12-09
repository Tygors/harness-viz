import { AGENT_RUN } from '../../data/agentRun';
import type { AtomDef } from '../types';

export const def: AtomDef = {
  slug: 'tool-use',
  num: '5.1',
  durationInFrames: 300,
  fps: 30,
  posterFrame: 285,
  frames: [
    { from: 0, at: 60, lines: [1, 2, 3, 4, 7] },
    { from: 90, at: 140, lines: [9, 10, 11, 13] },
    { from: 180, at: 220, lines: [14, 15, 16, 18] },
    { from: 245, at: 285, lines: [19, 20, 21] },
  ],
  text: {
    zh: {
      title: '工具调用：让模型伸手',
      subtitle:
        '工具不在模型内部：宿主把 JSON schema 随请求发过去，模型只回结构化 tool_use（名字 + 参数），宿主校验并执行，再把结果作为 observation 写回。',
      tags: ['tool use', 'function calling', 'JSON schema', 'agent'],
      refs: [
        {
          label: 'Anthropic · Tool use',
          href: 'https://docs.anthropic.com/en/docs/build-with-claude/tool-use/overview',
        },
        {
          label: 'OpenAI · Function calling',
          href: 'https://platform.openai.com/docs/guides/function-calling',
        },
      ],
      code: `TOOLS = [
    {"name": "read_file", "input_schema": {...}},
    {"name": "run_tests", "input_schema": {...}},
    {"name": "edit_file", "input_schema": {...}},
]

messages = [{"role": "user", "content": task}]

resp = model(messages, tools=TOOLS)        # text or tool_use
if resp.stop_reason != "tool_use":
    return resp.text                       # no tool needed

call = resp.tool_use                      # {"name", "input"}
checked = schema.validate(call, TOOLS)    # host, not model
if not checked.ok:
    return tool_error(checked.error)

result = execute(call.name, call.input)   # e.g. run_tests()
messages.append({"role": "tool", "content": result})
resp = model(messages, tools=TOOLS)       # observation -> next turn
return resp.text`,
      notes: [
        '工具是一份随请求发出去的 JSON schema：名字、说明、参数；模型据此决定要不要调用',
        '模型只回结构化 tool_use：工具名 + 参数。它不执行工具，也不知道结果',
        '宿主先校验 schema 与权限，再在自己的环境里执行；模型全程不碰文件',
        '结果以 tool 角色写回消息，模型看到 observation 后再决定下一步或收尾',
      ],
      outputs: [
        'tools = 3 · task = "Fix the failing test in tests/test_auth.py"\nrequest = messages + tools schema',
        'stop_reason = "tool_use"\ncall = {"name":"run_tests","input":{"path":"tests/test_auth.py"}}',
        `validate = schema ✓ · allowed\nexecute → "${AGENT_RUN.importError}"`,
        'role="tool" appended\nmodel → next turn or final text',
      ],
    },
    en: {
      title: 'Tool use: letting the model reach out',
      subtitle:
        'Tools are not inside the model. The host sends JSON schemas with the request, the model returns a structured tool_use (name + input), the host validates and runs it, then writes the result back as an observation.',
      tags: ['tool use', 'function calling', 'JSON schema', 'agent'],
      refs: [
        {
          label: 'Anthropic · Tool use',
          href: 'https://docs.anthropic.com/en/docs/build-with-claude/tool-use/overview',
        },
        {
          label: 'OpenAI · Function calling',
          href: 'https://platform.openai.com/docs/guides/function-calling',
        },
      ],
      code: `TOOLS = [
    {"name": "read_file", "input_schema": {...}},
    {"name": "run_tests", "input_schema": {...}},
    {"name": "edit_file", "input_schema": {...}},
]

messages = [{"role": "user", "content": task}]

resp = model(messages, tools=TOOLS)        # text or tool_use
if resp.stop_reason != "tool_use":
    return resp.text                       # no tool needed

call = resp.tool_use                      # {"name", "input"}
checked = schema.validate(call, TOOLS)    # host, not model
if not checked.ok:
    return tool_error(checked.error)

result = execute(call.name, call.input)   # e.g. run_tests()
messages.append({"role": "tool", "content": result})
resp = model(messages, tools=TOOLS)       # observation -> next turn
return resp.text`,
      notes: [
        'A tool is a JSON schema sent with the request: name, description, parameters. The model uses it to decide whether to call',
        'The model returns only a structured tool_use: name + input. It does not run the tool or know the result',
        'The host validates schema and permission first, then executes in its own environment; the model never touches files',
        'The result is appended as a tool message; the model reads the observation and decides what comes next',
      ],
      outputs: [
        'tools = 3 · task = "Fix the failing test in tests/test_auth.py"\nrequest = messages + tools schema',
        'stop_reason = "tool_use"\ncall = {"name":"run_tests","input":{"path":"tests/test_auth.py"}}',
        `validate = schema ✓ · allowed\nexecute → "${AGENT_RUN.importError}"`,
        'role="tool" appended\nmodel → next turn or final text',
      ],
    },
  },
};
