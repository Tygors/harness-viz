import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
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

function Chip({ text, color, filled }: { text: string; color: string; filled?: boolean }) {
  return (
    <span
      style={{
        flex: 'none',
        fontFamily: mono,
        fontSize: 7.6,
        letterSpacing: 0.3,
        color: filled ? BG : color,
        background: filled ? color : 'transparent',
        border: `1px solid ${color}`,
        borderRadius: 3,
        padding: '0 5px',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </span>
  );
}

function Layer({ label, sub, color, active, reveal, children, chips, footer }: {
  label: string;
  sub: string;
  color: string;
  active: boolean;
  reveal: number;
  children?: ReactNode;
  chips?: string[];
  footer?: string;
}) {
  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 5,
        borderRadius: 12,
        border: `${active ? 2 : 1}px solid ${active ? color : `${color}66`}`,
        background: active ? `${color}12` : 'rgba(255,255,255,0.022)',
        padding: '7px 9px',
        opacity: reveal,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, minWidth: 0 }}>
        <span style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1, color }}>{label}</span>
        <span style={{ fontFamily: mono, fontSize: 7.4, color: MUTED, whiteSpace: 'nowrap' }}>{sub}</span>
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 3, flexWrap: 'nowrap', overflow: 'hidden' }}>
          {(chips ?? []).map((c) => (
            <Chip key={c} text={c} color={active ? color : MUTED} />
          ))}
        </span>
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>{children}</div>
      {footer ? (
        <span
          style={{
            fontFamily: mono,
            fontSize: 7.8,
            color: active ? color : MUTED,
            opacity: 0.85,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {footer}
        </span>
      ) : null}
    </div>
  );
}

function RowCard({ title, sub, color, active, reveal, chips, lines = [] }: {
  title: string;
  sub: string;
  color: string;
  active: boolean;
  reveal: number;
  chips: string[];
  lines?: string[];
}) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        background: active ? `${color}10` : 'rgba(255,255,255,0.015)',
        border: `1px solid ${active ? color : `${color}55`}`,
        borderRadius: 7,
        padding: '5px 8px',
        opacity: reveal,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontFamily: mono, fontSize: 9, color }}>{title}</span>
        <span style={{ fontFamily: mono, fontSize: 7.2, color: MUTED, whiteSpace: 'nowrap' }}>{sub}</span>
      </div>
      {lines.map((l) => (
        <span key={l} style={{ fontFamily: mono, fontSize: 7.4, color: MUTED, whiteSpace: 'nowrap' }}>
          · {l}
        </span>
      ))}
      <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', marginTop: 'auto' }}>
        {chips.map((c) => (
          <Chip key={c} text={c} color={color} />
        ))}
      </div>
    </div>
  );
}

export function AiMapScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const step = frame >= 250 ? 3 : frame >= 180 ? 2 : frame >= 90 ? 1 : 0;
  const p1 = easeOut(clamp01((frame - 6) / 42));
  const p2 = easeOut(clamp01((frame - 96) / 42));
  const p3 = easeOut(clamp01((frame - 186) / 42));
  const p4 = easeOut(clamp01((frame - 256) / 42));
  const enter = p1;

  const defs = [
    {
      title: tr(locale, 'AI · 人工智能', 'AI'),
      sub: tr(locale, '让机器做「需要智能」的事', 'tasks that seem to need intelligence'),
      color: ACCENT,
      body: tr(locale, '规则引擎、搜索、专家系统都算，不一定要学习', 'rules, search, expert systems — no learning required'),
      chips: [tr(locale, '规则', 'rules'), tr(locale, '搜索', 'search'), tr(locale, '专家系统', 'expert systems')],
      active: step === 0,
      reveal: p1,
    },
    {
      title: tr(locale, 'ML · 机器学习', 'ML'),
      sub: tr(locale, '不写规则，从数据里学', 'learn from data, not hand-coded rules'),
      color: TEAL,
      body: tr(locale, '样本 → 损失 → 优化；目标是训练集外的泛化', 'examples → loss → optimizer; the goal is generalization'),
      chips: ['3.1–3.5', tr(locale, '分类 / 推荐', 'classifiers / recommenders')],
      active: step === 1,
      reveal: p2,
    },
    {
      title: tr(locale, 'DL · 深度学习', 'DL'),
      sub: tr(locale, '多层神经网络做表示学习', 'deep nets learn representations'),
      color: VIOLET,
      body: tr(locale, 'Transformer 在这一层；下面分判别式与生成式两支', 'transformers live here; below it splits into discriminative and generative'),
      chips: ['2.1–2.4', 'Transformer'],
      active: step === 2,
      reveal: p3,
    },
    {
      title: tr(locale, '生成式 AI / LLM', 'generative AI / LLM'),
      sub: tr(locale, '生成新内容的那一支', 'the branch that makes new content'),
      color: WARM,
      body: tr(locale, 'LLM = 生成式 ∩ 语言 ∩ 规模化；产品还要 harness', 'LLM = generative ∩ language ∩ scale; a product adds a harness'),
      chips: ['6.2', '6.3', '7.5'],
      active: step === 3,
      reveal: p4,
    },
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
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>0.1</span>
          <span
            style={{
              fontSize: 19,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {tr(locale, 'AI 是什么 · 一张关系图', 'What is AI · one relationship map')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          AI ⊃ ML ⊃ DL ⊃ {tr(locale, '生成式', 'generative')} ⊃ LLM
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '10px 0' }} />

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
        {/* nested sets */}
        <div style={{ flex: 1.55, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <span style={{ fontFamily: mono, fontSize: 8, color: MUTED }}>
              {tr(locale, '集合关系：每层都是上一层的一部分（非面积比例）', 'set relation: each ring is a subset (not to scale)')}
            </span>
          </div>
          <Layer
            label="AI"
            sub={tr(locale, '人工智能', 'artificial intelligence')}
            color={ACCENT}
            active={step === 0}
            reveal={enter}
            chips={[tr(locale, '规则', 'rules'), tr(locale, '搜索', 'search'), tr(locale, '专家系统', 'expert systems')]}
            footer={tr(locale, '规则 / 搜索 / 专家系统也能算 AI', 'rules / search / expert systems are AI too')}
          >
            <Layer
              label="ML"
              sub={tr(locale, '机器学习', 'machine learning')}
              color={TEAL}
              active={step === 1}
              reveal={enter}
              chips={[tr(locale, '分类', 'classifiers'), tr(locale, '推荐', 'recommenders'), tr(locale, '梯度提升', 'gradient boosting')]}
              footer={tr(locale, '样本 → 损失 → 优化；目标是训练集外的泛化', 'examples → loss → optimizer; generalize beyond training')}
            >
              <Layer
                label="DL"
                sub={tr(locale, '深度学习', 'deep learning')}
                color={VIOLET}
                active={step === 2}
                reveal={enter}
                chips={['CNN', 'Transformer', tr(locale, '语音', 'speech')]}
                footer={tr(locale, '判别式做判断，生成式造内容；Transformer 在这一层', 'discriminative judges, generative makes; transformers live here')}
              >
                <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 8 }}>
                  <RowCard
                    title={tr(locale, '判别式 DL', 'discriminative DL')}
                    sub={tr(locale, '分类 / 检测 / 识别', 'classify / detect / recognize')}
                    color={MUTED}
                    active={step === 2}
                    reveal={enter}
                    chips={[tr(locale, '识别', 'recognition'), '6.2 ASR']}
                    lines={[
                      tr(locale, 'CNN 分类 / 检测', 'CNN classify / detect'),
                      tr(locale, 'ASR 转写 6.2', 'ASR 6.2'),
                      tr(locale, '不生成新内容', 'does not generate'),
                    ]}
                  />
                  <Layer
                    label={tr(locale, '生成式 AI', 'generative AI')}
                    sub="GenAI"
                    color={WARM}
                    active={step === 3}
                    reveal={enter}
                    chips={[tr(locale, '扩散', 'diffusion'), 'TTS']}
                    footer={tr(locale, '扩散造像素、TTS 造波形、LLM 造 token', 'diffusion makes pixels, TTS waves, LLM tokens')}
                  >
                    <div
                      style={{
                        flex: 1,
                        minHeight: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        gap: 4,
                        borderRadius: 10,
                        border: `2px solid ${step === 3 ? ROSE : `${ROSE}55`}`,
                        background: `linear-gradient(135deg, ${ROSE}1A, ${WARM}0D)`,
                        padding: '8px 12px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                        <span style={{ fontFamily: mono, fontSize: 13, letterSpacing: 1, color: ROSE }}>LLM</span>
                        <span style={{ fontFamily: mono, fontSize: 8, color: MUTED }}>
                          {tr(locale, '语言模型 · 规模化', 'language model at scale')}
                        </span>
                      </div>
                      <span style={{ fontSize: 10, color: INK }}>
                        {tr(
                          locale,
                          '0.2 下一 token 预测 → 整个 Ch2 的计算栈',
                          '0.2 next-token prediction → the whole Ch2 stack',
                        )}
                      </span>
                      <span style={{ fontFamily: mono, fontSize: 8, color: MUTED }}>
                        {tr(
                          locale,
                          '同一个 token 接口 → 文本 / 代码 / 语音 / 图像 latent',
                          'one token interface → text / code / speech / image latent',
                        )}
                      </span>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        <Chip text="Qwen3.5-9B" color={ROSE} filled />
                        <Chip text="DeepSeek V4" color={ROSE} />
                        <Chip text="0.2 · 7.5" color={MUTED} />
                      </div>
                    </div>
                  </Layer>
                </div>
              </Layer>
            </Layer>
          </Layer>
        </div>

        {/* definitions + harness */}
        <div style={{ width: 360, flex: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {defs.map((d) => (
            <div
              key={d.title}
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                background: d.active ? `${d.color}12` : PANEL,
                border: `1px solid ${d.active ? d.color : LINE}`,
                borderRadius: 7,
                padding: '4px 8px',
                opacity: d.reveal * (d.active ? 1 : 0.6),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
                <span style={{ fontFamily: mono, fontSize: 8.6, color: d.color, whiteSpace: 'nowrap' }}>
                  {d.title}
                </span>
                <span
                  style={{
                    fontFamily: mono,
                    fontSize: 7,
                    color: MUTED,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {d.sub}
                </span>
              </div>
              <span
                style={{
                  fontSize: 8.4,
                  color: d.active ? INK : MUTED,
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {d.body}
              </span>
              <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                {d.chips.map((c) => (
                  <Chip key={c} text={c} color={d.color} />
                ))}
              </div>
            </div>
          ))}

          <div
            style={{
              flex: 1.1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              background: `linear-gradient(135deg, ${ACCENT}14, transparent 70%), ${PANEL}`,
              border: `1px solid ${step === 3 ? ACCENT : LINE}`,
              borderRadius: 7,
              padding: '5px 8px',
              opacity: enter * (step === 3 ? 1 : 0.6),
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontFamily: mono, fontSize: 8.8, color: ACCENT }}>
                {tr(locale, 'HARNESS · 模型之外', 'HARNESS · beyond the model')}
              </span>
              <span style={{ fontFamily: mono, fontSize: 7, color: MUTED }}>
                {tr(locale, '模型只是引擎', 'the model is an engine')}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              <Chip text="4.6 memory" color={ACCENT} />
              <Chip text="4.7 RAG" color={ACCENT} />
              <Chip text="5.1 tools" color={ACCENT} />
              <Chip text="5.3 ReAct" color={ACCENT} />
              <Chip text="5.4 harness" color={ACCENT} filled />
              <Chip text="5.5 MCP" color={ACCENT} />
            </div>
            <span
              style={{
                fontSize: 8.2,
                color: INK,
                lineHeight: 1.3,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {tr(locale, '产品 = LLM + 工具 / 记忆 / 检索 / 权限 / 循环', 'product = LLM + tools / memory / retrieval / permissions / loop')}
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          flex: 'none',
          marginTop: 9,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: `linear-gradient(90deg, ${ACCENT}16, transparent 64%), ${PANEL}`,
          border: `1px solid ${LINE}`,
          borderRadius: 8,
          padding: '7px 12px',
        }}
      >
        <span style={{ fontFamily: mono, fontSize: 9, color: ACCENT }}>AI ⊃ ML ⊃ DL ⊃ GenAI ⊃ LLM</span>
        <span style={{ fontSize: 10.5, color: INK, whiteSpace: 'nowrap' }}>
          {tr(locale, '每一圈都回答一个「能不能」；最里面那圈回答「下一个 token 是什么」', 'each ring answers a different question; the innermost answers “what is the next token?”')}
        </span>
        <span style={{ marginLeft: 'auto', fontFamily: mono, fontSize: 8, color: MUTED, whiteSpace: 'nowrap' }}>
          {tr(locale, '往下：0.2 预测下一个字', 'next: 0.2 predict the next token')}
        </span>
      </div>
    </AbsoluteFill>
  );
}
