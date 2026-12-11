import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import { DEEPSEEK } from '../../data/deepseek';
import type { DSClaim } from '../../data/deepseek';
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
const f = (n: number) => (n >= 1e12 ? `${(n / 1e12).toFixed(3)}T` : `${(n / 1e9).toFixed(1)}B`);
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

const STATUS_COLOR: Record<DSClaim['status'], string> = {
  verified: TEAL,
  code: ACCENT,
  claim: WARM,
};

const claimZh: Record<string, string> = {
  scale: '规模：1.6T / 49B · 284B / 13B',
  attention: '混合注意力 CSA + HCA',
  mhc: 'mHC 超连接残差',
  muon: 'Muon 优化器',
  data: '32T 训练 token',
  post: 'SFT + GRPO + 蒸馏',
  precision: 'FP4 专家 + FP8',
  modes: '三档推理强度',
};

const claimLabel = (c: DSClaim, locale: 'en' | 'zh') =>
  locale === 'zh' ? claimZh[c.id] ?? c.label : c.label;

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

function SectionHead({ tag, sub, color }: { tag: string; sub: string; color: string }) {
  return (
    <div style={{ width: 118, flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontFamily: mono, fontSize: 13, letterSpacing: 1, color }}>{tag}</span>
      <span style={{ fontFamily: mono, fontSize: 10.5, color: MUTED, lineHeight: 1.35 }}>{sub}</span>
    </div>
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
        padding: '10px 14px',
        opacity: active ? 1 : 0.72,
      }}
    >
      {children}
    </div>
  );
}

function StackBar({ experts, total, color, label }: {
  experts: number;
  total: number;
  color: string;
  label: string;
}) {
  const share = experts / total;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, width: 250 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: mono, fontSize: 10 }}>
        <span style={{ color }}>{label}</span>
        <span style={{ color: MUTED }}>{pct(share)} experts</span>
      </div>
      <div style={{ height: 12, borderRadius: 3, background: LINE, overflow: 'hidden', display: 'flex' }}>
        <div style={{ width: `${share * 100}%`, background: color }} />
        <div style={{ flex: 1, background: `${VIOLET}66` }} />
      </div>
      <span style={{ fontFamily: mono, fontSize: 9.5, color: MUTED }}>
        {f(experts)} stored experts · {f(total - experts)} other
      </span>
    </div>
  );
}

export function DeepSeekScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const D = DEEPSEEK;
  const P = D.models.pro;
  const F = D.models.flash;
  const V = D.models.v32;
  const step = frame >= 250 ? 3 : frame >= 180 ? 2 : frame >= 90 ? 1 : 0;
  const p1 = easeOut(clamp01((frame - 6) / 42));
  const p2 = easeOut(clamp01((frame - 96) / 42));
  const p3 = easeOut(clamp01((frame - 186) / 42));
  const p4 = easeOut(clamp01((frame - 256) / 40));
  const verified = D.claims.filter((c) => c.status === 'verified').length;
  const codeCount = D.claims.filter((c) => c.status === 'code').length;
  const claimCount = D.claims.filter((c) => c.status === 'claim').length;

  const rows: { label: string; pro: string; flash: string; accent?: boolean }[] = [
    { label: tr(locale, '专家（共存）', 'experts stored'), pro: f(P.recompute.stored_experts), flash: f(F.recompute.stored_experts) },
    { label: tr(locale, '注意力', 'attention'), pro: f(P.recompute.attention), flash: f(F.recompute.attention) },
    { label: tr(locale, '嵌入 / 输出头', 'embeddings / head'), pro: f(P.recompute.embedding), flash: f(F.recompute.embedding) },
    { label: 'MTP', pro: f(P.recompute.mtp), flash: f(F.recompute.mtp) },
    { label: tr(locale, '主栈 = 卡片', 'main stack = card'), pro: f(P.recompute.main_without_mtp), flash: f(F.recompute.main_without_mtp), accent: true },
    { label: 'HF total', pro: f(P.hf_total), flash: f(F.hf_total) },
    { label: tr(locale, '每 token 激活', 'activated / token'), pro: f(P.recompute.active), flash: f(F.recompute.active), accent: true },
  ];

  const statusList: { key: DSClaim['status']; n: number; label: string }[] = [
    { key: 'verified', n: verified, label: tr(locale, '已核实', 'verified') },
    { key: 'code', n: codeCount, label: tr(locale, '源码可查', 'code-backed') },
    { key: 'claim', n: claimCount, label: tr(locale, '仅声明', 'claim only') },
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
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>7.5</span>
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {tr(locale, '读更新日志 · DeepSeek V4 的 Pro 与 Flash', 'Reading a release · DeepSeek V4 Pro & Flash')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 11, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          deepseek-ai/DeepSeek-V4-Pro · {D.license} · {tr(locale, '抓取', 'fetched')} {D.fetched}
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '10px 0' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 9,
        }}
      >
        {/* 1 · claims */}
        <Band active={step === 0}>
          <SectionHead tag="READ" color={ACCENT} sub={tr(locale, '把发布句拆成断言', 'split the launch into claims')} />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 14, opacity: p1 }}>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {D.claims.map((c, i) => (
                <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <span
                    style={{
                      width: 64,
                      flex: 'none',
                      fontFamily: mono,
                      fontSize: 9.5,
                      color: STATUS_COLOR[c.status],
                      opacity: clamp01((p1 - i * 0.05) * 3),
                    }}
                  >
                    {c.status.toUpperCase()}
                  </span>
                  <span
                    style={{
                      fontFamily: mono,
                      fontSize: 11,
                      color: INK,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      opacity: clamp01((p1 - i * 0.05) * 3),
                    }}
                  >
                    {claimLabel(c, locale)}
                  </span>
                </div>
              ))}
            </div>
            <div
              style={{
                width: 400,
                flex: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                background: `linear-gradient(180deg, ${ACCENT}0D, transparent 70%), ${PANEL}`,
                border: `1px solid ${ACCENT}33`,
                borderRadius: 7,
                padding: '6px 9px',
              }}
            >
              <span style={{ fontFamily: mono, fontSize: 10.5, color: ACCENT }}>
                {tr(locale, '同一份更新日志，两个尺寸', 'one release, two sizes')}
              </span>
              {[
                ['DeepSeek-V4-Pro', `${P.card_total} · ${P.card_active}`, '1M · FP4+FP8'],
                ['DeepSeek-V4-Flash', `${F.card_total} · ${F.card_active}`, '1M · FP4+FP8'],
                ['DeepSeek-V3.2', `${V.card_total} · ${V.card_active}`, `${V.context} · FP8`],
              ].map(([name, scale, prec], i) => (
                <div key={name} style={{ display: 'flex', alignItems: 'baseline', gap: 8, opacity: clamp01((p1 - i * 0.12) * 3) }}>
                  <span style={{ fontFamily: mono, fontSize: 10.5, color: i === 2 ? MUTED : INK, width: 132, flex: 'none' }}>
                    {name}
                  </span>
                  <span style={{ fontFamily: mono, fontSize: 10.5, color: i === 2 ? MUTED : TEAL }}>{scale}</span>
                  <span style={{ marginLeft: 'auto', fontFamily: mono, fontSize: 9.5, color: MUTED }}>{prec}</span>
                </div>
              ))}
            </div>
          </div>
        </Band>

        {/* 2 · recompute */}
        <Band active={step === 1}>
          <SectionHead tag="VERIFY" color={TEAL} sub={tr(locale, '用 config 重算参数', 'recompute from config')} />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 16, opacity: p2 }}>
            <div style={{ width: 530, flex: 'none', display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ display: 'flex', gap: 8, fontFamily: mono, fontSize: 9.5, color: MUTED, paddingBottom: 2 }}>
                <span style={{ width: 122 }} />
                <span style={{ width: 66, textAlign: 'right' }}>Pro</span>
                <span style={{ width: 66, textAlign: 'right' }}>Flash</span>
              </div>
              {rows.map((r) => (
                <div key={r.label} style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                  <span style={{ width: 122, flex: 'none', fontFamily: mono, fontSize: 10, color: r.accent ? INK : MUTED }}>
                    {r.label}
                  </span>
                  <span style={{ width: 66, textAlign: 'right', fontFamily: mono, fontSize: 10.5, color: r.accent ? TEAL : INK }}>
                    {r.pro}
                  </span>
                  <span style={{ width: 66, textAlign: 'right', fontFamily: mono, fontSize: 10.5, color: r.accent ? TEAL : INK }}>
                    {r.flash}
                  </span>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 5, marginTop: 3 }}>
                <Chip text={`Δ HF ${f(P.hf_total - P.recompute.total)} / ${f(F.hf_total - F.recompute.total)}`} color={MUTED} />
                <Chip text={`${P.config.num_hidden_layers}L · ${P.config.n_routed_experts}+1 · top-${P.config.num_experts_per_tok}`} color={MUTED} />
                <Chip text={`${F.config.num_hidden_layers}L · ${F.config.n_routed_experts}+1 · top-${F.config.num_experts_per_tok}`} color={MUTED} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <StackBar experts={P.recompute.stored_experts} total={P.hf_total} color={TEAL} label="V4-Pro" />
              <StackBar experts={F.recompute.stored_experts} total={F.hf_total} color={TEAL} label="V4-Flash" />
              <span style={{ fontFamily: mono, fontSize: 9.5, color: MUTED }}>
                {tr(locale, '专家占参数 97.0% / 95.6%', 'experts are 97.0% / 95.6% of params')}
              </span>
            </div>
          </div>
        </Band>

        {/* 3 · source */}
        <Band active={step === 2}>
          <SectionHead tag="SOURCE" color={VIOLET} sub={tr(locale, '断言落到开源代码', 'claims → open code')} />
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 7,
              opacity: p3,
            }}
          >
            {D.code.map((c) => (
              <div
                key={c.symbol}
                style={{
                  minWidth: 0,
                  background: PANEL,
                  border: `1px solid ${VIOLET}33`,
                  borderRadius: 5,
                  padding: '6px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
                  <span style={{ fontFamily: mono, fontSize: 10, color: VIOLET, flex: 'none' }}>
                    L{c.line}
                  </span>
                  <span
                    style={{
                      fontFamily: mono,
                      fontSize: 11,
                      color: INK,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {c.symbol}
                  </span>
                  <span style={{ marginLeft: 'auto', fontFamily: mono, fontSize: 9.5, color: MUTED, flex: 'none' }}>
                    {c.maps}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: mono,
                    fontSize: 9.5,
                    color: MUTED,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {c.claim}
                </span>
              </div>
            ))}
          </div>
        </Band>

        {/* 4 · Phase G */}
        <Band active={step === 3}>
          <SectionHead tag="PHASE G" color={WARM} sub={tr(locale, '能验证 vs 只能信', 'verifiable vs claim')} />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 14, opacity: p4 }}>
            <div style={{ width: 340, flex: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', gap: 5 }}>
                {statusList.map((s) => (
                  <Chip key={s.key} text={`${s.n} ${s.label}`} color={STATUS_COLOR[s.key]} filled={s.key !== 'claim'} />
                ))}
              </div>
              <span style={{ fontFamily: mono, fontSize: 10, color: MUTED }}>
                {tr(locale, '仅声明：', 'claim only: ')}
                {D.claims
                  .filter((c) => c.status === 'claim')
                  .map((c) => claimLabel(c, locale))
                  .join(' · ')}
              </span>
              <span style={{ fontFamily: mono, fontSize: 9.5, color: MUTED, lineHeight: 1.35 }}>
                {tr(
                  locale,
                  '训练代码未随权重发布 → 优化器 / 数据 / RL 只能算 claim',
                  'training code is not in the release → optimizer / data / RL stay claims',
                )}
              </span>
            </div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={{ fontFamily: mono, fontSize: 10.5, color: WARM }}>
                {tr(locale, 'benchmark 先看 shots（来自同一张模型卡）', 'benchmarks carry shots (from the same card)')}
              </span>
              {D.benchmarks.map((b) => (
                <div key={b.name} style={{ display: 'flex', alignItems: 'baseline', gap: 7, minWidth: 0 }}>
                  <span style={{ width: 130, flex: 'none', fontFamily: mono, fontSize: 10.5, color: INK, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {b.name}
                  </span>
                  <span style={{ width: 50, flex: 'none', fontFamily: mono, fontSize: 9.5, color: MUTED }}>
                    {b.shots}
                  </span>
                  <span style={{ fontFamily: mono, fontSize: 10, color: MUTED }}>
                    {b.v32} → <span style={{ color: TEAL }}>{b.pro}</span>
                  </span>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 4, marginTop: 2, flexWrap: 'wrap' }}>
                <Chip text={tr(locale, '真实会话回放', 'real session replay')} color={WARM} />
                <Chip text="trajectory eval" color={WARM} />
                <Chip text={tr(locale, '安全边界', 'safety boundaries')} color={WARM} />
                <Chip text={tr(locale, '复现 1 条 claim', 'reproduce 1 claim')} color={WARM} />
              </div>
            </div>
          </div>
        </Band>
      </div>
    </AbsoluteFill>
  );
}
