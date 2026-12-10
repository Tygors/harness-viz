import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import enData from '../../data/groundtruth/en.json';
import zhData from '../../data/groundtruth/zh.json';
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

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const reveal = (frame: number, start: number, dur = 14) => clamp01((frame - start) / dur);

type Candidate = { display: string; prob: number; logit: number };

type Example = {
  key: 'en' | 'zh';
  label: string;
  sub: string;
  color: string;
  tint: string;
  prompt: string;
  candidates: Candidate[];
  vocab: number;
  losses: { step: number; loss: number }[];
};

const EXAMPLES: Record<'en' | 'zh', Example> = {
  en: {
    key: 'en',
    label: 'EN',
    sub: 'nanoGPT · char-level',
    color: ACCENT,
    tint: 'rgba(76,125,255,0.16)',
    prompt: enData.nextToken.prompt,
    candidates: enData.nextToken.candidates,
    vocab: enData.config.vocabSize,
    losses: enData.training.losses,
  },
  zh: {
    key: 'zh',
    label: '中文',
    sub: 'MiniMind 768 · word/subword',
    color: WARM,
    tint: 'rgba(242,184,75,0.16)',
    prompt: zhData.nextToken.prompt,
    candidates: zhData.nextToken.candidates,
    vocab: zhData.config.vocabSize,
    losses: zhData.training.losses,
  },
};

const tail = (s: string, n: number) => (s.length > n ? `…${s.slice(-n)}` : s);

function Badge({ color, children }: { color: string; children: string }) {
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 9,
        color,
        border: `1px solid ${color}33`,
        background: PANEL,
        borderRadius: 6,
        padding: '2px 6px',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

function Column({
  ex,
  frame,
  stage,
  compact,
}: {
  ex: Example;
  frame: number;
  stage: number;
  compact: boolean;
}) {
  const target = ex.candidates[0];
  const ce = -Math.log(target.prob);
  const baseline = Math.log(ex.vocab);
  const ppl = Math.exp(ce);
  const maxP = Math.max(...ex.candidates.map((c) => c.prob));
  const bars = easeOut(clamp01((frame - 8) / 48));
  const targetIn = reveal(frame, 96, 16);
  const gaugeIn = reveal(frame, 184, 16);
  const chartIn = reveal(frame, 252, 16);

  const gaugeX = Math.min(0.994, Math.max(0, ce / baseline));
  const losses = ex.losses;
  const maxLoss = Math.max(...losses.map((l) => l.loss));
  const pts = losses
    .map((l, i) => {
      const x = 4 + (losses.length > 1 ? (i / (losses.length - 1)) * 192 : 0);
      const y = 4 + (1 - l.loss / maxLoss) * 48;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const firstLoss = losses[0].loss;
  const lastLoss = losses[losses.length - 1].loss;

  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: compact ? 5 : 7,
        background: PANEL,
        border: `1px solid ${LINE}`,
        borderRadius: 10,
        padding: compact ? 9 : 12,
      }}
    >
      <div style={{ flex: 'none', display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontFamily: mono, fontSize: 10, letterSpacing: 1, color: ex.color }}>
          {ex.label}
        </span>
        <span
          style={{
            fontFamily: mono,
            fontSize: 9,
            color: MUTED,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {ex.sub}
        </span>
      </div>

      {/* input context → the token the model must predict */}
      <div
        style={{
          flex: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          fontFamily: mono,
          fontSize: compact ? 10 : 12,
          minWidth: 0,
        }}
      >
        <span style={{ color: MUTED, flex: 'none' }}>x</span>
        <span
          style={{
            color: '#C9D2E0',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            minWidth: 0,
          }}
        >
          {tail(ex.prompt, compact ? 14 : 24)}
        </span>
        <span
          style={{
            flex: 'none',
            padding: '2px 6px',
            borderRadius: 5,
            border: `1px solid ${stage >= 2 ? TEAL : ex.color}`,
            background: stage >= 2 ? `${TEAL}1c` : 'transparent',
            color: stage >= 2 ? TEAL : MUTED,
            opacity: stage >= 2 ? 0.4 + 0.6 * targetIn : 1,
          }}
        >
          {stage >= 2 ? target.display : '?'}
        </span>
      </div>

      {/* probabilities: only the target's bar matters */}
      <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
        {ex.candidates.map((c, i) => {
          const isTarget = i === 0;
          const color = isTarget ? TEAL : ex.color;
          const frac = maxP > 0 ? Math.sqrt(c.prob / maxP) : 0;
          return (
            <div key={`${c.display}-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  flex: 'none',
                  width: compact ? 46 : 56,
                  fontFamily: mono,
                  fontSize: compact ? 9 : 10,
                  color: isTarget && stage >= 2 ? TEAL : INK,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {c.display === ' ' ? '␣' : c.display}
              </span>
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  height: 9,
                  background: `${LINE}66`,
                  borderRadius: 2,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${(frac * bars * 100).toFixed(1)}%`,
                    height: '100%',
                    background: isTarget ? (stage >= 2 ? TEAL : color) : `${color}66`,
                    borderRadius: 2,
                  }}
                />
              </div>
              <span
                style={{
                  flex: 'none',
                  width: compact ? 48 : 54,
                  textAlign: 'right',
                  fontFamily: mono,
                  fontSize: compact ? 9 : 10,
                  color: isTarget && stage >= 2 ? TEAL : MUTED,
                }}
              >
                {c.prob.toFixed(4)}
              </span>
            </div>
          );
        })}
      </div>

      {/* the loss itself */}
      <div
        style={{
          flex: 'none',
          fontFamily: mono,
          fontSize: compact ? 10 : 12,
          lineHeight: 1.55,
          minHeight: compact ? 34 : 40,
        }}
      >
        {stage < 2 ? (
          <>
            <div style={{ color: INK }}>p = softmax(logits)</div>
            <div style={{ color: MUTED }}>softmax(logits).sum(-1) = 1</div>
          </>
        ) : (
          <>
            <div style={{ color: '#C9D2E0' }}>
              y = {target.display} · p(y) = {target.prob.toFixed(4)}
            </div>
            <div style={{ color: MUTED }}>
              CE = −ln p(y) ={' '}
              <span style={{ fontSize: compact ? 15 : 19, color: TEAL }}>{ce.toFixed(4)}</span>
            </div>
          </>
        )}
      </div>

      {/* step 3: where the loss sits on [certain, uniform]; step 4: batch mean */}
      <div
        style={{
          flex: 'none',
          minHeight: compact ? 58 : 78,
          display: 'flex',
          alignItems: 'flex-end',
        }}
      >
        {stage <= 2 && (
          <div style={{ fontSize: 10, lineHeight: 1.4, color: MUTED }}>
            {tr(
              ex.key,
              'one-hot 标签让其它 token 的项全为 0——loss 只看正确那一格。',
              'A one-hot label zeroes every other term — only the true slot survives.',
            )}
          </div>
        )}

        {stage === 3 && (
          <div style={{ width: '100%', opacity: gaugeIn, fontFamily: mono }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 8,
                color: MUTED,
                marginBottom: 3,
              }}
            >
              <span>0 · certain</span>
              <span>ln V = {baseline.toFixed(3)} · uniform</span>
            </div>
            <div
              style={{
                position: 'relative',
                height: 12,
                background: '#1A2330',
                border: `1px solid ${LINE}`,
                borderRadius: 3,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${(gaugeX * 100).toFixed(2)}%`,
                  minWidth: 2,
                  height: '100%',
                  background: `linear-gradient(90deg, ${TEAL}55, ${TEAL})`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: -1,
                  left: `calc(${(gaugeX * 100).toFixed(2)}% - 1.5px)`,
                  width: 3,
                  height: 'calc(100% + 2px)',
                  background: INK,
                  borderRadius: 1,
                  boxShadow: `0 0 6px ${TEAL}`,
                }}
              />
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 5,
              }}
            >
              <span style={{ fontSize: 9, color: TEAL }}>CE {ce.toFixed(4)}</span>
              <Badge color={TEAL}>{`ppl = e^CE = ${ppl.toFixed(2)}`}</Badge>
            </div>
          </div>
        )}

        {stage >= 4 && (
          <div style={{ width: '100%', opacity: chartIn, fontFamily: mono }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                fontSize: 8,
                color: MUTED,
                marginBottom: 2,
              }}
            >
              <span>{tr(ex.key, 'batch 平均 loss', 'batch mean loss')}</span>
              <span>
                {firstLoss.toFixed(4)} → {lastLoss.toFixed(4)}
              </span>
            </div>
            <svg
              viewBox="0 0 200 56"
              preserveAspectRatio="none"
              style={{ width: '100%', height: compact ? 42 : 52 }}
            >
              <line x1="4" y1="52" x2="196" y2="52" stroke={LINE} strokeWidth="0.7" />
              {losses.map((l, i) => {
                const x = 4 + (losses.length > 1 ? (i / (losses.length - 1)) * 192 : 0);
                const y = 4 + (1 - l.loss / maxLoss) * 48;
                return <circle key={i} cx={x} cy={y} r="1.5" fill={TEAL} />;
              })}
              <polyline points={pts} fill="none" stroke={TEAL} strokeWidth="1.4" />
            </svg>
            <div style={{ fontSize: 8, color: MUTED, marginTop: 1 }}>
              loss = mean CE over B×T positions
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function CrossEntropyScene({ focus = 'all', locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const shown: Array<'en' | 'zh'> = focus === 'all' ? ['en', 'zh'] : [focus];
  const compact = focus === 'all';

  const caption =
    stage === 1
      ? tr(
          locale,
          '模型对全词表打分，softmax 把 logits 变成每个 token 的概率。',
          'The model scores the whole vocab; softmax turns logits into a probability per token.',
        )
      : stage === 2
        ? tr(
            locale,
            '交叉熵只读正确 token 的概率：CE = −ln p(y)。给对的概率越大，loss 越小。',
            'Cross-entropy reads only the true token: CE = −ln p(y). The more probability it got, the lower the loss.',
          )
        : stage === 3
          ? tr(
              locale,
              '刻度：p → 1 时 CE → 0；均匀乱猜要 ln V。perplexity = e^CE 是「在几个 token 里犹豫」。',
              'Scale: CE → 0 as p → 1; uniform guessing costs ln V. perplexity = e^CE ≈ how many tokens it is torn between.',
            )
          : tr(
              locale,
              '一个 batch 的 loss 是 B×T 个位置的平均；训练就是把这个平均一点点压下去。',
              'A batch loss averages CE over B×T positions; training is pushing that average down.',
            );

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

      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 12,
          flex: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>3.2</span>
          <span
            style={{
              fontSize: 19,
              fontWeight: 600,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, '交叉熵损失 · CE = −ln p(y)', 'Cross-entropy · CE = −ln p(y)')}
          </span>
        </div>
        <span
          style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}
        >
          loss = mean over B×T positions
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '14px 0' }} />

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
          borderRadius: 12,
          padding: 12,
        }}
      >
        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 10 }}>
          {shown.map((loc) => (
            <Column key={loc} ex={EXAMPLES[loc]} frame={frame} stage={stage} compact={compact} />
          ))}
        </div>

        <div
          style={{
            flex: 'none',
            borderTop: `1px solid ${LINE}`,
            paddingTop: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: stage === 4 ? TEAL : stage === 3 ? WARM : ACCENT,
              flex: 'none',
            }}
          />
          <span style={{ fontSize: 12, lineHeight: 1.4, color: '#C9D2E0', minWidth: 0 }}>
            {caption}
          </span>
        </div>

        <div style={{ flex: 'none', fontFamily: mono, fontSize: 8, color: MUTED, opacity: 0.85 }}>
          {tr(
            locale,
            'code: F.cross_entropy · 真值 EN nanoGPT 字符级 / 中文 MiniMind 768',
            'code: F.cross_entropy · real EN nanoGPT char-level / ZH MiniMind 768',
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}
