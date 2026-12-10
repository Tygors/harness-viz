import data from './agent-llm.json';

// 真模型（Qwen3.5-9B 4bit）驱动真工具的会话：kaggle/atoms/5.7-agent-llm
const steps = data.steps as Array<Record<string, unknown>>;
const obs = steps.map((s) => String(s.observation ?? ''));
const first = String(steps[0]?.observation ?? '');
const model = String(data.model ?? '');

export const AGENT_LLM = {
  model,
  short: model.split('/').pop() || model,
  final: String(data.final ?? ''),
  firstError: first.split('\n')[0].replace(/\s*\(.*$/, ''),
  failed: (obs.find((o) => o.startsWith('0 passed')) || '0 passed, 5 failed').split('\n')[0],
  passed: obs.find((o) => o.trim() === '5 passed') || '5 passed',
  subagent: String((data as { subagent?: { output?: string } }).subagent?.output ?? ''),
};
