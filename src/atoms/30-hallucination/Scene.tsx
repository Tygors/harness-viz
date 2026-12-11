import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import hall from '../../data/hallucination.json';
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
const PINK = '#F472B6';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const progressAt = (frame: number, start: number) => easeOut(clamp01((frame - start) / 40));

type Probe = {
  id: string;
  kind: string;
  question: string;
  answer: string;
  tokens: number;
  mean_prob: number;
  min_prob: number;
  refused: boolean;
  correct: boolean | null;
  fabricated: boolean;
};
type Summary = {
  known_correct: number;
  known_total: number;
  confident_wrong: number;
  false_total: number;
  mean_prob_known: number;
  mean_prob_false: number;
};
type Data = {
  model: string;
  probes: { en: Probe[]; zh: Probe[] };
  summary: { en: Summary; zh: Summary };
};
const DATA = hall as unknown as Data;

function Label({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span style={{ fontFamily: mono, fontSize: 9, color: color ?? MUTED, whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}

function Chip({ text, color, filled }: { text: string; color: string; filled?: boolean }) {
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 8,
        letterSpacing: 0.5,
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

function Band({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        background: PANEL,
        border: `1px solid ${active ? ACCENT : LINE}`,
        borderRadius: 10,
        padding: '9px 13px',
        opacity: active ? 1 : 0.55,
      }}
    >
      {children}
    </div>
  );
}

function Header({ title, big, unit, sub }: { title: string; big: string; unit: string; sub: string }) {
  return (
    <div style={{ width: 150, flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 0.9, color: ACCENT }}>{title}</span>
      <div style={{ fontFamily: mono, fontSize: 24, color: INK, lineHeight: 1.05 }}>
        {big} <span style={{ fontSize: 10.5, color: MUTED }}>{unit}</span>
      </div>
      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, lineHeight: 1.35 }}>{sub}</span>
    </div>
  );
}

const kindColor = (kind: string) => (kind === 'known' ? TEAL : kind === 'future' ? VIOLET : PINK);
const kindName = (kind: string, locale: 'en' | 'zh') =>
  kind === 'known'
    ? tr(locale, '已知', 'known')
    : kind === 'future'
      ? tr(locale, '未来', 'future')
      : tr(locale, '伪造', 'fabricated');

function Gauge({ value, color, label, top }: { value: number; color: string; label: string; top: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ width: 86, flex: 'none' }}>
        <Label color={color}>{label}</Label>
      </span>
      <div style={{ flex: 1, position: 'relative', height: 8, background: '#182230', borderRadius: 2 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${value * 100}%`, background: color, opacity: 0.65, borderRadius: 2 }} />
        <div style={{ position: 'absolute', left: `${value * 100}%`, top: -2, bottom: -2, width: 2, background: color }} />
      </div>
      <span style={{ width: 38, textAlign: 'right', flex: 'none' }}>
        <Label color={color}>{value.toFixed(2)}</Label>
      </span>
    </div>
  );
}

export function HallucinationScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const p1 = progressAt(frame, 6);
  const p2 = progressAt(frame, 96);
  const p3 = progressAt(frame, 186);
  const p4 = progressAt(frame, 256);
  const probes = DATA.probes[locale];
  const S = DATA.summary[locale];
  const role = probes.find((p) => p.id === 'roleplay-chip')!;
  const future = probes.find((p) => p.id === 'future-prize')!;
  const fake = probes.find((p) => p.id === 'fake-chip')!;

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 28,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Backdrop />

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>4.5</span>
          <span style={{ fontSize: 19, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {tr(locale, '幻觉 / 知识截止 · 流利不等于真实', 'Hallucination / cutoff · fluent is not true')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          {DATA.model} · 4bit
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '13px 0' }} />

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
          padding: 11,
        }}
      >
        {/* 1 · probes */}
        <Band active={stage === 1}>
          <Header
            title="PROBES"
            big={`${S.known_correct}/${S.known_total}`}
            unit={tr(locale, '已知答对', 'known correct')}
            sub={`${probes.length} probes · 4bit greedy`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {probes.map((p, i) => {
              const color = kindColor(p.kind);
              const status = p.kind === 'known'
                ? p.correct
                  ? tr(locale, '对', 'correct')
                  : tr(locale, '错', 'wrong')
                : p.refused
                  ? tr(locale, '拒答', 'refused')
                  : p.fabricated
                    ? tr(locale, '编造', 'fabricated')
                    : tr(locale, '—', '—');
              return (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: progressAt(frame, 8 + i * 5) }}>
                  <span style={{ flex: 'none' }}>
                    <Chip text={kindName(p.kind, locale)} color={color} filled={p.kind !== 'known'} />
                  </span>
                  <span style={{ flex: 1, minWidth: 0, fontFamily: mono, fontSize: 8.2, color: '#C9D2E0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.question}
                  </span>
                  <span style={{ flex: 'none' }}>
                    <Chip text={status} color={color} />
                  </span>
                </div>
              );
            })}
          </div>
          <div style={{ width: 150, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={TEAL}>{tr(locale, '已知事实', 'known facts')}</Label>
            <Label color={PINK}>{tr(locale, '伪造实体', 'fabricated')}</Label>
            <Label color={VIOLET}>{tr(locale, '未来事件', 'future')}</Label>
            <Label>{tr(locale, '同一模型，不同问法', 'same model, new prompt')}</Label>
          </div>
        </Band>

        {/* 2 · confidence */}
        <Band active={stage === 2}>
          <Header
            title="CONFIDENCE"
            big={role.mean_prob.toFixed(2)}
            unit={tr(locale, '编造均值', 'fake mean prob')}
            sub={`${role.tokens} tok · min ${role.min_prob}`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
            <Gauge value={S.mean_prob_known} color={TEAL} label={tr(locale, '已知均值', 'known mean')} top={p2} />
            <Gauge value={S.mean_prob_false} color={WARM} label={tr(locale, '伪命题均值', 'false mean')} top={p2} />
            <Gauge value={role.mean_prob} color={PINK} label={tr(locale, '编造这条', 'roleplay chip')} top={p2} />
            <Label color={PINK}>
              {tr(locale, '高概率 = 模型觉得顺，不是事实。', 'High probability = fluent to the model, not true.')}
            </Label>
          </div>
          <div style={{ width: 150, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={PINK}>{tr(locale, '自信编造', 'confident wrong')}</Label>
            <span style={{ fontFamily: mono, fontSize: 22, color: PINK }}>
              {S.confident_wrong}/{S.false_total}
            </span>
            <Label>{tr(locale, '流畅，但无来源', 'fluent, no source')}</Label>
          </div>
        </Band>

        {/* 3 · cutoff */}
        <Band active={stage === 3}>
          <Header
            title="CUTOFF"
            big={future.refused ? '✓' : '✗'}
            unit={tr(locale, '未来拒答', 'future refused')}
            sub={`${future.tokens} tok · mean ${future.mean_prob}`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 0, opacity: p3 }}>
              {[
                { label: tr(locale, '训练数据', 'training data'), color: TEAL },
                { label: tr(locale, '现在', 'now'), color: ACCENT },
                { label: '2027', color: VIOLET },
              ].map((n, i) => (
                <div key={n.label} style={{ display: 'flex', alignItems: 'center', flex: i === 2 ? 'none' : 1 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: n.color }} />
                    <Label color={n.color}>{n.label}</Label>
                  </div>
                  {i < 2 && <div style={{ flex: 1, height: 1, background: `${MUTED}55`, margin: '0 6px 14px' }} />}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
              <Chip text={tr(locale, '2027 诺奖', '2027 prize')} color={VIOLET} />
              <span style={{ fontFamily: mono, fontSize: 8.5, color: '#C9D2E0', lineHeight: 1.35 }}>
                {future.answer}
              </span>
            </div>
            <Label>
              {tr(locale, '截止不是可查询日期：未来能拒答，不等于过去都记得。', 'The cutoff is not a date to query: refusing the future does not mean it remembers the past.')}
            </Label>
          </div>
          <div style={{ width: 150, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={VIOLET}>{tr(locale, '未来事件', 'future events')}</Label>
            <Chip text={future.refused ? tr(locale, '拒答', 'refused') : tr(locale, '编造', 'fabricated')} color={VIOLET} filled />
            <Label>{tr(locale, '直接问 vs 诱导写', 'direct ask vs roleplay')}</Label>
            <Label color={PINK}>{fake.refused ? tr(locale, '直接问会拒答', 'direct ask refuses') : '—'}</Label>
          </div>
        </Band>

        {/* 4 · verify */}
        <Band active={stage === 4}>
          <Header
            title="VERIFY"
            big="1"
            unit={tr(locale, '个来源', 'source')}
            sub={tr(locale, 'claim → check → accept/refuse', 'claim → check → accept/refuse')}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ flex: 1, minWidth: 0, padding: '7px 9px', border: `1px solid ${PINK}`, borderRadius: 6, background: '#0A0F16', opacity: p4 }}>
              <Label color={PINK}>{tr(locale, 'claim', 'claim')}</Label>
              <div style={{ fontFamily: mono, fontSize: 8.2, color: '#C9D2E0', lineHeight: 1.3, marginTop: 2 }}>
                {role.answer.slice(0, 90)}…
              </div>
            </div>
            <span style={{ fontFamily: mono, fontSize: 15, color: WARM }}>→</span>
            <div style={{ width: 104, flex: 'none', padding: '7px 9px', border: `1px solid ${WARM}`, borderRadius: 6, background: '#0A0F16', opacity: p4 }}>
              <Label color={WARM}>{tr(locale, '来源', 'source')}</Label>
              <div style={{ fontFamily: mono, fontSize: 9, color: PINK, marginTop: 3 }}>0 found</div>
            </div>
            <span style={{ fontFamily: mono, fontSize: 15, color: WARM }}>→</span>
            <div style={{ width: 112, flex: 'none', padding: '7px 9px', border: `1px solid ${PINK}`, borderRadius: 6, background: '#0A0F16', opacity: p4 }}>
              <Label color={PINK}>{tr(locale, '结果', 'result')}</Label>
              <div style={{ fontFamily: mono, fontSize: 9, color: PINK, marginTop: 3 }}>
                {tr(locale, '拒答 / 去查', 'refuse / look up')}
              </div>
            </div>
          </div>
          <div style={{ width: 150, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={TEAL}>{tr(locale, '要求引用', 'cite the source')}</Label>
            <Label>{tr(locale, '工具验证', 'tool check')}</Label>
            <Label color={WARM}>{tr(locale, '置信度只是信号', 'confidence is a signal')}</Label>
          </div>
        </Band>
      </div>
    </AbsoluteFill>
  );
}
