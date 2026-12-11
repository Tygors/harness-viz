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
/** Keep the structure faintly visible before its step arrives. */
const ghost = (p: number) => 0.25 + 0.75 * p;

function Chip({ text, color, filled }: { text: string; color: string; filled?: boolean }) {
  return (
    <span
      style={{
        flex: 'none',
        fontFamily: mono,
        fontSize: 10.5,
        letterSpacing: 0.2,
        color: filled ? BG : color,
        background: filled ? color : 'transparent',
        border: `1px solid ${color}`,
        borderRadius: 4,
        padding: '1px 6px',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </span>
  );
}

function Band({
  label,
  sub,
  color,
  active,
  reveal,
  inset = 0,
  grow = false,
  body,
  chips,
  footer,
  children,
}: {
  label: string;
  sub: string;
  color: string;
  active: boolean;
  reveal: number;
  inset?: number;
  grow?: boolean;
  body: string;
  chips: string[];
  footer?: string;
  children?: ReactNode;
}) {
  return (
    <div
      style={{
        marginLeft: `${inset}%`,
        marginRight: `${inset}%`,
        flex: grow ? 1 : 'none',
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 7,
        borderRadius: 14,
        border: `${active ? 2 : 1}px solid ${active ? color : `${color}66`}`,
        background: active ? `${color}10` : 'rgba(255,255,255,0.02)',
        padding: '11px 14px',
        opacity: reveal,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 9, minWidth: 0 }}>
        <span style={{ fontFamily: mono, fontSize: 18, letterSpacing: 0.8, color }}>{label}</span>
        <span style={{ fontFamily: mono, fontSize: 11, color: MUTED, whiteSpace: 'nowrap' }}>{sub}</span>
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {chips.map((c) => (
            <Chip key={c} text={c} color={active ? color : MUTED} />
          ))}
        </span>
      </div>
      <span style={{ fontSize: 14, color: active ? INK : MUTED, lineHeight: 1.35 }}>{body}</span>
      {children ? (
        <div
          style={{
            flex: grow ? 1 : 'none',
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            marginTop: 2,
          }}
        >
          {children}
        </div>
      ) : null}
      {footer ? (
        <span
          style={{
            fontFamily: mono,
            fontSize: 11,
            color: active ? color : MUTED,
            opacity: 0.9,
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

function DefCard({
  title,
  sub,
  body,
  color,
  active,
  reveal,
  chips,
}: {
  title: string;
  sub: string;
  body: string;
  color: string;
  active: boolean;
  reveal: number;
  chips: string[];
}) {
  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 5,
        borderRadius: 9,
        border: `1px solid ${active ? color : LINE}`,
        background: active ? `${color}12` : PANEL,
        padding: '9px 11px',
        opacity: reveal * (active ? 1 : 0.55),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, minWidth: 0 }}>
        <span style={{ fontFamily: mono, fontSize: 13, color, whiteSpace: 'nowrap' }}>{title}</span>
        <span
          style={{
            fontFamily: mono,
            fontSize: 10.5,
            color: MUTED,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {sub}
        </span>
      </div>
      <span style={{ fontSize: 13, color: active ? INK : MUTED, lineHeight: 1.35 }}>{body}</span>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 'auto' }}>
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

  const defs = [
    {
      title: 'AI',
      sub: tr(locale, '人工智能', 'artificial intelligence'),
      body: tr(
        locale,
        '让机器完成「需要智能」的任务；规则、搜索、专家系统都算，不一定要学习。',
        'Machines doing tasks that seem to require intelligence — rules, search, expert systems, no learning required.',
      ),
      chips: [tr(locale, '规则', 'rules'), tr(locale, '搜索', 'search'), tr(locale, '专家系统', 'expert systems')],
      color: ACCENT,
      active: step === 0,
      reveal: ghost(p1),
    },
    {
      title: 'ML',
      sub: tr(locale, '机器学习', 'machine learning'),
      body: tr(
        locale,
        '不写规则，给样本、定损失、做优化；目标是训练集之外的泛化。',
        'No hand-coded rules: examples → loss → optimizer, with generalization beyond the training set.',
      ),
      chips: ['3.1–3.5', tr(locale, '分类 / 推荐', 'classifiers / recommenders')],
      color: TEAL,
      active: step === 1,
      reveal: ghost(p2),
    },
    {
      title: 'DL',
      sub: tr(locale, '深度学习', 'deep learning'),
      body: tr(
        locale,
        '多层神经网络做表示学习；Transformer 在这一层，下面分判别式与生成式。',
        'Deep nets learn representations; Transformers live here, split below into discriminative and generative.',
      ),
      chips: ['CNN', 'Transformer', tr(locale, '语音', 'speech')],
      color: VIOLET,
      active: step === 2,
      reveal: ghost(p3),
    },
    {
      title: tr(locale, '生成式 AI', 'generative AI'),
      sub: 'GenAI',
      body: tr(
        locale,
        '生成新内容的那一支：扩散造像素、TTS 造波形、LLM 造 token。',
        'The branch that makes new content: diffusion makes pixels, TTS waves, LLM tokens.',
      ),
      chips: [tr(locale, '扩散', 'diffusion'), 'TTS', 'LLM'],
      color: WARM,
      active: step === 3,
      reveal: ghost(p4),
    },
  ];

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 30,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Backdrop />

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 14, flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>0.1</span>
          <span
            style={{
              fontSize: 23,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {tr(locale, 'AI 是什么 · 一张关系图', 'What is AI · one relationship map')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 12, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          AI ⊃ ML ⊃ DL ⊃ {tr(locale, '生成式', 'generative')} ⊃ LLM
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '12px 0' }} />

      <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 16 }}>
        {/* nested sets */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontFamily: mono, fontSize: 12, color: MUTED }}>
            {tr(locale, '集合关系：每一层都是上一层的一部分（宽度不按比例）', 'set relation: each band is a subset (width not to scale)')}
          </span>

          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
              boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
              border: `1px solid ${LINE}`,
              borderRadius: 14,
              padding: 12,
              justifyContent: 'center',
            }}
          >
            <Band
              label="AI"
              sub={tr(locale, '人工智能', 'artificial intelligence')}
              color={ACCENT}
              active={step === 0}
              reveal={p1}
              body={tr(locale, '让机器做「需要智能」的事', 'tasks that seem to need intelligence')}
              chips={[tr(locale, '规则', 'rules'), tr(locale, '搜索', 'search'), tr(locale, '专家系统', 'expert systems')]}
              footer={tr(locale, '规则 / 搜索 / 专家系统也能算 AI', 'rules / search / expert systems are AI too')}
            >
              <Band
                label="ML"
                sub={tr(locale, '机器学习', 'machine learning')}
                color={TEAL}
                active={step === 1}
                reveal={ghost(p2)}
                inset={3}
                body={tr(locale, '不写规则，从数据里学', 'learn from data, not hand-coded rules')}
                chips={[tr(locale, '分类', 'classifiers'), tr(locale, '推荐', 'recommenders'), tr(locale, '梯度提升', 'gradient boosting')]}
                footer={tr(locale, '样本 → 损失 → 优化；目标是泛化', 'examples → loss → optimizer; generalize')}
              >
                <Band
                  label="DL"
                  sub={tr(locale, '深度学习', 'deep learning')}
                  color={VIOLET}
                  active={step === 2}
                  reveal={ghost(p3)}
                  inset={6}
                  body={tr(locale, '多层神经网络做表示学习', 'deep nets learn representations')}
                  chips={['CNN', 'Transformer', tr(locale, '语音', 'speech')]}
                  footer={tr(locale, '判别式做判断，生成式造内容', 'discriminative judges, generative makes')}
                >
                  <div
                    style={{
                      display: 'flex',
                      gap: 10,
                      minHeight: 240,
                      alignItems: 'stretch',
                    }}
                  >
                    <div
                      style={{
                        flex: 0.85,
                        minWidth: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                        borderRadius: 10,
                        border: `1px solid ${step === 2 ? MUTED : `${MUTED}55`}`,
                        background: 'rgba(255,255,255,0.015)',
                        padding: '10px 12px',
                        opacity: ghost(p3),
                      }}
                    >
                      <span style={{ fontFamily: mono, fontSize: 12, color: MUTED }}>
                        {tr(locale, '判别式 DL', 'discriminative DL')}
                      </span>
                      <span style={{ fontSize: 13, color: INK, lineHeight: 1.35 }}>
                        {tr(locale, '分类 / 检测 / 识别；不生成新内容', 'classify / detect / recognize; does not generate')}
                      </span>
                      <span style={{ fontFamily: mono, fontSize: 11.5, color: MUTED }}>
                        · CNN · {tr(locale, '检测', 'detection')}
                      </span>
                      <span style={{ fontFamily: mono, fontSize: 11.5, color: MUTED }}>
                        · ASR 6.2
                      </span>
                      <span style={{ marginTop: 'auto', display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        <Chip text={tr(locale, '识别', 'recognition')} color={MUTED} />
                        <Chip text="6.2 ASR" color={MUTED} />
                      </span>
                    </div>

                    <Band
                      label={tr(locale, '生成式 AI', 'generative AI')}
                      sub="GenAI"
                      color={WARM}
                      active={step === 3}
                      reveal={ghost(p4)}
                      grow
                      body={tr(locale, '生成新内容的那一支', 'the branch that makes new content')}
                      chips={[tr(locale, '扩散', 'diffusion'), 'TTS']}
                    >
                      <div
                        style={{
                          flex: 1,
                          minHeight: 0,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          gap: 6,
                          borderRadius: 11,
                          border: `2px solid ${step === 3 ? ROSE : `${ROSE}55`}`,
                          background: `linear-gradient(135deg, ${ROSE}1A, ${WARM}0D)`,
                          padding: '12px 16px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 9 }}>
                          <span style={{ fontFamily: mono, fontSize: 21, letterSpacing: 1, color: ROSE }}>LLM</span>
                          <span style={{ fontFamily: mono, fontSize: 11, color: MUTED }}>
                            {tr(locale, '语言模型 · 规模化', 'language model at scale')}
                          </span>
                        </div>
                        <span style={{ fontSize: 14.5, color: INK, lineHeight: 1.35 }}>
                          {tr(locale, '0.2 下一 token 预测 → 整个 Ch2 的计算栈', '0.2 next-token prediction → the whole Ch2 stack')}
                        </span>
                        <span style={{ fontFamily: mono, fontSize: 11.5, color: MUTED }}>
                          {tr(locale, '同一个 token 接口 → 文本 / 代码 / 语音 / 图像 latent', 'one token interface → text / code / speech / image latent')}
                        </span>
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 2 }}>
                          <Chip text="Qwen3.5-9B" color={ROSE} filled />
                          <Chip text="DeepSeek V4" color={ROSE} />
                          <Chip text="0.2 · 7.5" color={MUTED} />
                        </div>
                      </div>
                    </Band>
                  </div>
                </Band>
              </Band>
            </Band>
          </div>
        </div>

        {/* definitions + harness */}
        <div style={{ width: 410, flex: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {defs.map((d) => (
            <DefCard
              key={d.title}
              title={d.title}
              sub={d.sub}
              body={d.body}
              color={d.color}
              active={d.active}
              reveal={d.reveal}
              chips={d.chips}
            />
          ))}

          <div
            style={{
              flex: 1.1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              background: `linear-gradient(135deg, ${ACCENT}14, transparent 70%), ${PANEL}`,
              border: `1px solid ${step === 3 ? ACCENT : LINE}`,
              borderRadius: 9,
              padding: '10px 11px',
              opacity: ghost(p4) * (step === 3 ? 1 : 0.6),
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
              <span style={{ fontFamily: mono, fontSize: 13, color: ACCENT }}>
                {tr(locale, 'HARNESS · 模型之外', 'HARNESS · beyond the model')}
              </span>
              <span style={{ fontFamily: mono, fontSize: 10.5, color: MUTED }}>
                {tr(locale, '模型只是引擎', 'the model is an engine')}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              <Chip text="4.6 memory" color={ACCENT} />
              <Chip text="4.7 RAG" color={ACCENT} />
              <Chip text="5.1 tools" color={ACCENT} />
              <Chip text="5.3 ReAct" color={ACCENT} />
              <Chip text="5.4 harness" color={ACCENT} filled />
              <Chip text="5.5 MCP" color={ACCENT} />
            </div>
            <span style={{ fontSize: 13, color: INK, lineHeight: 1.35 }}>
              {tr(locale, '产品 = LLM + 工具 / 记忆 / 检索 / 权限 / 循环', 'product = LLM + tools / memory / retrieval / permissions / loop')}
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          flex: 'none',
          marginTop: 10,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          background: `linear-gradient(90deg, ${ACCENT}16, transparent 64%), ${PANEL}`,
          border: `1px solid ${LINE}`,
          borderRadius: 9,
          padding: '9px 14px',
        }}
      >
        <span style={{ fontFamily: mono, fontSize: 12, color: ACCENT }}>AI ⊃ ML ⊃ DL ⊃ GenAI ⊃ LLM</span>
        <span style={{ fontSize: 13.5, color: INK, whiteSpace: 'nowrap' }}>
          {tr(locale, '每一圈都回答一个「能不能」；最里面那圈回答「下一个 token 是什么」', 'each ring answers a different question; the innermost answers “what is the next token?”')}
        </span>
        <span style={{ marginLeft: 'auto', fontFamily: mono, fontSize: 11, color: MUTED, whiteSpace: 'nowrap' }}>
          {tr(locale, '往下：0.2 预测下一个字', 'next: 0.2 predict the next token')}
        </span>
      </div>
    </AbsoluteFill>
  );
}
