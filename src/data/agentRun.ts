import run from './agent-run.json';

// 真实工具执行（kaggle/atoms/5.3-agent-run → agent-run.json）。观测不是 mock。
const firstLine = (s: string) => s.split('\n')[0];

export const AGENT_RUN = {
  tools: run.tools.map((t) => t.name),
  importError: firstLine(run.steps[0].observation).replace(/\s*\(.*$/, ''),
  buggyLine: firstLine(run.steps[1].observation),
  editResult: firstLine(run.steps[2].observation),
  passResult: firstLine(run.steps[3].observation),
  final: run.final,
};
