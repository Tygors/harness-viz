import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { AGENT_LLM } from '../../data/agentLlm';
import { DIFFUSION } from '../../data/diffusion';
import { EVAL } from '../../data/eval';
import gtEn from '../../data/groundtruth/en.json';
import loraData from '../../data/lora.json';
import { MULTIMODAL } from '../../data/multimodal';
import { REASONING } from '../../data/reasoning';
import scale from '../../data/scale.json';
import distill from '../../data/distill-quant.json';
import { tr } from '../../i18n/ui';
import type { SceneProps } from '../types';

const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const sans =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';

const BG = '#0E1116';
const CARD = '#11161D';
const PANEL = '#0C1119';
const LINE = '#26313F';
const INK = '#ECEAE4';
const MUTED = '#8B96A8';
const ACCENT = '#4C7DFF';
const WARM = '#F2B84B';
const TEAL = '#5FD0A8';
const VIOLET = '#A78BFA';
const ROSE = '#F27A7A';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const nextProb = (gtEn.nextToken.candidates[0].prob * 100).toFixed(2);
const finalLoss = (gtEn.training.losses.at(-1)?.loss ?? 0).toFixed(4);
const paramsB = (scale.params.total / 1e9).toFixed(2);
const int4Ppl =
  (distill.full_quant.schemes as Array<{ name: string; ppl: number }>).find(
    (s) => s.name === 'int4 group 64',
  )?.ppl ?? 0;
const loraPct = (loraData.trainable_share * 100).toFixed(2);
const ttsTok = MULTIMODAL.tts.runs.find((r) => r.id === 'zh')?.audio_tokens ?? 0;
const reasonGold = REASONING.cases[0]?.gold ?? '—';
const diffusionSteps = DIFFUSION.en.gen.steps;

const gtLosses = groundtruthEnLosses();
function groundtruthEnLosses() {
  const rows = gtEn.training.losses as Array<{ step: number; loss: number }>;
  return rows.map((r) => Number(r.loss));
}

type Node = { num: string; label: string; stat: string };
type Col = {
  key: string;
  tag: string;
  chap: string;
  sub: string;
  color: string;
  nodes: Node[];
};

function Spark({ values, color, width = 118, height = 22 }: {
  values: number[];
  color: string;
  width?: number;
  height?: number;
}) {
  if (!values.length) return null;
  const hi = Math.max(...values);
  const lo = Math.min(...values);
  const span = hi - lo || 1;
  const pts = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * width;
      const y = height - 2 - ((v - lo) / span) * (height - 5);
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      <path d={pts} fill="none" stroke={color} strokeWidth="1.3" />
    </svg>
  );
}

function CiBar({ lo, hi, acc, color, width = 118, height = 18 }: {
  lo: number;
  hi: number;
  acc: number;
  color: string;
  width?: number;
  height?: number;
}) {
  return (
    <div style={{ width, height, position: 'relative' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: height / 2 - 2, height: 3, background: LINE, borderRadius: 2 }} />
      <div
        style={{
          position: 'absolute',
          left: `${lo * 100}%`,
          width: `${Math.max(3, (hi - lo) * 100)}%`,
          top: height / 2 - 4,
          height: 7,
          borderRadius: 3,
          background: `${color}33`,
          border: `1px solid ${color}66`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: `calc(${acc * 100}% - 3px)`,
          top: height / 2 - 5,
          width: 6,
          height: 10,
          borderRadius: 2,
          background: color,
        }}
      />
    </div>
  );
}

function Chip({ text, color, filled }: { text: string; color: string; filled?: boolean }) {
  return (
    <span
      style={{
        flex: 'none',
        fontFamily: mono,
        fontSize: 10,
        letterSpacing: 0.4,
        color: filled ? BG : color,
        background: filled ? color : 'transparent',
        border: `1px solid ${color}`,
        borderRadius: 3,
        padding: '1px 5px',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </span>
  );
}

function Column({ col, active, progress, frame, start, locale, ci }: {
  col: Col;
  active: boolean;
  progress: number;
  frame: number;
  start: number;
  locale: 'en' | 'zh';
  ci: { lo: number; hi: number; acc: number };
}) {
  const pulse = active ? Math.floor(((frame - start) / 9) % col.nodes.length) : -1;
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        opacity: active ? 1 : 0.72,
        transition: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          padding: '7px 9px 8px',
          background: `linear-gradient(180deg, ${col.color}14, transparent 80%), ${PANEL}`,
          border: `1px solid ${active ? col.color : LINE}`,
          borderRadius: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontFamily: mono, fontSize: 13, letterSpacing: 1, color: col.color }}>
            {col.tag}
          </span>
          <span style={{ fontFamily: mono, fontSize: 9.5, color: MUTED }}>{col.chap}</span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9.5, color: MUTED, whiteSpace: 'nowrap' }}>
          {col.sub}
        </span>
        <div style={{ height: 26, marginTop: 1 }}>
          {col.key === 'model' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 6 }}>
              {['t', 'o', 'k', 'e', 'n'].map((c) => (
                <span
                  key={c}
                  style={{
                    fontFamily: mono,
                    fontSize: 9,
                    color: col.color,
                    border: `1px solid ${col.color}55`,
                    borderRadius: 2,
                    padding: '0 3px',
                  }}
                >
                  {c}
                </span>
              ))}
              <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>→ p(next)</span>
            </div>
          ) : col.key === 'train' ? (
            <Spark values={gtLosses} color={col.color} />
          ) : col.key === 'serve' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 5 }}>
              <span style={{ width: 26, height: 5, background: col.color, borderRadius: 2 }} />
              <span style={{ width: 44, height: 5, background: `${col.color}66`, borderRadius: 2 }} />
              <span style={{ fontFamily: mono, fontSize: 9, color: MUTED }}>9.65B → 19.31 GB</span>
            </div>
          ) : col.key === 'harness' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
              <span style={{ fontFamily: mono, fontSize: 15, color: col.color }}>↺</span>
              <span style={{ fontFamily: mono, fontSize: 9.5, color: MUTED }}>
                {tr(locale, '模型提案 · 宿主执行', 'model proposes · host runs')}
              </span>
            </div>
          ) : (
            <CiBar lo={ci.lo} hi={ci.hi} acc={ci.acc} color={col.color} />
          )}
        </div>
      </div>

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          borderLeft: `1px solid ${col.color}44`,
          paddingLeft: 9,
        }}
      >
        {col.nodes.map((node, i) => {
          const reveal = clamp01((progress - i * 0.055) * 3);
          const hot = active && i === pulse;
          return (
            <div
              key={node.num}
              style={{
                position: 'relative',
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                background: hot ? `${col.color}1C` : PANEL,
                border: `1px solid ${hot ? col.color : `${col.color}33`}`,
                borderRadius: 6,
                padding: '6px 9px',
                opacity: reveal,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: -12,
                  top: 13,
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  background: hot ? col.color : `${col.color}77`,
                }}
              />
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, minWidth: 0 }}>
                <span
                  style={{
                    flex: 'none',
                    fontFamily: mono,
                    fontSize: 10.5,
                    color: hot ? col.color : `${col.color}CC`,
                  }}
                >
                  {node.num}
                </span>
                <span
                  style={{
                    fontSize: 13,
                    color: INK,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {node.label}
                </span>
              </div>
              <span
                style={{
                  fontFamily: mono,
                  fontSize: 10.5,
                  color: hot ? col.color : MUTED,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: 'block',
                }}
              >
                {node.stat}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MapScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const evalRun = EVAL[locale].runs.greedy;
  const evalK = evalRun ? evalRun.correct.filter(Boolean).length : 0;
  const evalN = EVAL[locale].items.length || EVAL.config.n_items;
  const evalLo = evalRun?.ci[0] ?? 0;
  const evalHi = evalRun?.ci[1] ?? 0;
  const ci = { lo: evalLo, hi: evalHi, acc: evalRun?.accuracy ?? 0 };
  const step = frame >= 250 ? 3 : frame >= 180 ? 2 : frame >= 90 ? 1 : 0;
  const starts = [6, 96, 186, 256];
  const p = easeOut(clamp01((frame - starts[step]) / 42));

  const cols: Col[] = [
    {
      key: 'model',
      tag: 'MODEL',
      chap: 'Ch0–2',
      color: ACCENT,
      sub: tr(locale, '一个 token 怎么算出来', 'how one token is computed'),
      nodes: [
        { num: '0.2', label: tr(locale, '预测下一个字', 'next-token prediction'), stat: `m ${nextProb}%` },
        { num: '1.1–1.2', label: tr(locale, '分词 / BPE', 'tokens / BPE'), stat: '27 ↔ 248k' },
        { num: '1.3', label: tr(locale, '词嵌入', 'embeddings'), stat: '128d → 4096d' },
        { num: '1.4', label: tr(locale, '位置编码 / RoPE', 'position / RoPE'), stat: '64/256 · 262K' },
        { num: '2.1', label: tr(locale, '注意力', 'attention'), stat: '16 heads · 4 KV' },
        { num: '2.2', label: tr(locale, 'Transformer Block', 'transformer block'), stat: '32 layers' },
        { num: '2.3', label: tr(locale, 'logits → 采样', 'logits → sample'), stat: 'T 0.5 / 1 / 2' },
        { num: '2.4', label: tr(locale, '自回归 + KV cache', 'AR + KV cache'), stat: '32 KiB/token' },
      ],
    },
    {
      key: 'train',
      tag: 'TRAIN',
      chap: 'Ch3',
      color: TEAL,
      sub: tr(locale, '权重怎么学会', 'how the weights are learned'),
      nodes: [
        { num: '3.1', label: tr(locale, '训练数据 x / y', 'x and shifted y'), stat: 'ids[:-1] / ids[1:]' },
        { num: '3.2', label: tr(locale, '交叉熵', 'cross-entropy'), stat: `loss ${finalLoss}` },
        { num: '3.3', label: tr(locale, '反向传播', 'backprop'), stat: 'grad 6 / −4' },
        { num: '3.4–3.5', label: tr(locale, '优化器 · 训练一步', 'optimizer · one step'), stat: 'Adam 90% @45' },
        { num: '3.6', label: tr(locale, 'base → chat', 'base → chat'), stat: 'EOS vs 48 tok' },
        { num: '3.7', label: tr(locale, '规模与算力', 'scale'), stat: `${paramsB}B params` },
        { num: '3.8', label: tr(locale, 'dense vs MoE', 'dense vs MoE'), stat: '3.46B active' },
        { num: '3.9', label: tr(locale, '蒸馏 / 量化', 'distill / quant'), stat: `int4 PPL ${int4Ppl.toFixed(2)}` },
      ],
    },
    {
      key: 'serve',
      tag: 'SERVE',
      chap: 'Ch4',
      color: VIOLET,
      sub: tr(locale, '怎么把它跑起来', 'how it is served'),
      nodes: [
        { num: '4.1', label: tr(locale, '开放权重', 'open weights'), stat: '19.31 GB' },
        { num: '4.2', label: tr(locale, 'API / Key', 'API / key'), stat: 'SSE · 429' },
        { num: '4.3', label: tr(locale, '提示词模板', 'chat template'), stat: '<|im_start|>' },
        { num: '4.4', label: tr(locale, '上下文窗口', 'context window'), stat: '262,144' },
        { num: '4.5', label: tr(locale, '幻觉 / 截止', 'hallucination / cutoff'), stat: '2/2 known' },
        { num: '4.6', label: tr(locale, '记忆', 'memory'), stat: '−79.7%' },
        { num: '4.7', label: tr(locale, 'RAG', 'RAG'), stat: '384d · top-3' },
        { num: '4.8', label: tr(locale, 'LoRA', 'LoRA'), stat: `${loraPct}% trainable` },
      ],
    },
    {
      key: 'harness',
      tag: 'HARNESS',
      chap: 'Ch5',
      color: WARM,
      sub: tr(locale, '怎么让它替你干活', 'how it gets work done'),
      nodes: [
        { num: '5.1', label: tr(locale, '工具调用', 'tool calls'), stat: 'tool_use' },
        { num: '5.2', label: tr(locale, '工作流 vs Agent', 'workflow vs agent'), stat: 'code ↔ model' },
        { num: '5.3', label: tr(locale, 'ReAct', 'ReAct'), stat: 'Thought → Act' },
        { num: '5.4', label: tr(locale, 'Harness', 'harness'), stat: `0 → 5 passed` },
        { num: '5.5', label: 'MCP', stat: 'JSON-RPC 2.0' },
        { num: '5.6', label: tr(locale, 'Skill / 插件', 'skills'), stat: 'SKILL.md' },
        { num: '5.7', label: tr(locale, '子代理', 'subagents'), stat: 'summary back' },
        { num: '5.8', label: 'Vibe coding', stat: 'taste + tests' },
      ],
    },
    {
      key: 'world',
      tag: 'WORLD',
      chap: 'Ch6–7',
      color: ROSE,
      sub: tr(locale, '还能做什么 · 怎么信', 'what else · how to trust'),
      nodes: [
        { num: '6.1', label: tr(locale, '推理模型', 'reasoning'), stat: `${reasonGold} ✓` },
        { num: '6.2', label: tr(locale, '多模态 / 语音', 'multimodal / speech'), stat: `${ttsTok} tok · 42×` },
        { num: '6.3', label: tr(locale, '扩散 / 文生图', 'diffusion'), stat: `${diffusionSteps} UNet` },
        {
          num: '7.1',
          label: tr(locale, '评测 / 污染', 'evaluation / contamination'),
          stat: `${evalK}/${evalN} ± CI`,
        },
        {
          num: '7.2–7.3',
          label: tr(locale, '延伸：AGI / 记新词', 'extras: AGI / new terms'),
          stat: tr(locale, 'AGI · 术语卡', 'AGI · term cards'),
        },
      ],
    },
  ];

  const colActive = (key: string) => {
    if (step === 0) return key === 'model';
    if (step === 1) return key === 'train';
    if (step === 2) return key === 'serve' || key === 'harness';
    return key === 'world';
  };

  const groups: string[][] = [['model'], ['train'], ['serve', 'harness'], ['world']];
  const groupLabel = [
    'MODEL',
    'TRAIN',
    'SERVE + HARNESS',
    'WORLD + EVAL',
  ];

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 24,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Backdrop />

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>7.4</span>
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {tr(locale, '总结 · 一张图串起 LLM 与 harness', 'Summary · the whole stack on one map')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 11, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          Ch0–7 · {tr(locale, '每个数字都可溯源', 'every number traceable')}
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '10px 0' }} />

      {/* flow rail */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none', marginBottom: 10 }}>
        {groups.map((g, i) => {
          const on = g.some(colActive);
          const color = cols.find((c) => c.key === g[0])?.color ?? ACCENT;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: 24,
                  borderRadius: 4,
                  border: `1px solid ${on ? color : LINE}`,
                  background: on ? `${color}14` : 'transparent',
                  fontFamily: mono,
                  fontSize: 10,
                  letterSpacing: 0.8,
                  color: on ? color : MUTED,
                  whiteSpace: 'nowrap',
                }}
              >
                {groupLabel[i]}
              </div>
              {i < groups.length - 1 ? (
                <span style={{ fontFamily: mono, fontSize: 11, color: on ? color : MUTED, flex: 'none' }}>
                  →
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          gap: 12,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 12,
        }}
      >
        {cols.map((col) => (
          <Column
            key={col.key}
            col={col}
            active={colActive(col.key)}
            progress={p}
            frame={frame}
            start={starts[step]}
            locale={locale}
            ci={ci}
          />
        ))}
      </div>

      <div
        style={{
          flex: 'none',
          marginTop: 9,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          background: `linear-gradient(90deg, ${ACCENT}16, transparent 64%), ${PANEL}`,
          border: `1px solid ${LINE}`,
          borderRadius: 8,
          padding: '7px 12px',
        }}
      >
        <span style={{ fontSize: 13, color: INK, whiteSpace: 'nowrap' }}>
          {tr(
            locale,
            '一个 token 的概率 → 一套能干活、可评测的 harness',
            'a next-token probability → a harness that works and can be evaluated',
          )}
        </span>
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 5, flexWrap: 'nowrap' }}>
          <Chip text={`${paramsB}B params`} color={TEAL} />
          <Chip text="262K ctx" color={VIOLET} />
          <Chip text={`${AGENT_LLM.failed.split(' ')[0]} → ${AGENT_LLM.passed}`} color={WARM} />
          <Chip text={`${evalK}/${evalN} [${Math.round(evalLo * evalN)}–${Math.round(evalHi * evalN)}]`} color={ROSE} />
        </span>
      </div>
    </AbsoluteFill>
  );
}
