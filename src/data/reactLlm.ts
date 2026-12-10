import data from './react-llm.json';

// 真模型（Qwen3.5-9B，thinking on）的 ReAct 轨迹：kaggle/atoms/5.3-react-llm
const clean = (s: unknown) =>
  String(s ?? '')
    .replace(/<think>/gi, '')
    .replace(/<\/think>/gi, '')
    .replace(/<\|[^|]*\|>/g, '')
    .replace(/\]\]>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

type RowData = {
  n: number;
  thought: string;
  action: { name: string; args: Record<string, string> } | null;
  observation: string;
  ok?: boolean;
  final: string;
};

const rows: RowData[] = (data.rows as Array<Record<string, unknown>>).map((r) => {
  const action = r.action as { name?: string; arguments?: Record<string, string> } | undefined;
  return {
    n: Number(r.n),
    thought: clean(r.thought),
    action: action?.name ? { name: String(action.name), args: action.arguments ?? {} } : null,
    observation: clean(r.observation),
    ok: r.ok as boolean | undefined,
    final: r.final ? clean(r.final) : '',
  };
});

export const REACT_LLM = {
  model: String(data.model ?? ''),
  short: String(data.model ?? '').split('/').pop() || '',
  final: clean(data.final),
  rows,
};

export const reactAction = (r?: RowData) =>
  r?.action ? `${r.action.name}(${r.action.args?.path ?? ''})` : '';
