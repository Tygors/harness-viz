import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import scale from '../../data/scale.json';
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

const P = scale.params;
const C = scale.compute;
const M = scale.memory;
const K = scale.kv;
const A = scale.arch;

const B = (n: number) => `${(n / 1e9).toFixed(2)}B`;
const nf = (n: number) => n.toLocaleString();

function Band({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        background: PANEL,
        border: `1px solid ${active ? ACCENT : LINE}`,
        borderRadius: 10,
        padding: '10px 14px',
        opacity: active ? 1 : 0.55,
      }}
    >
      {children}
    </div>
  );
}

function Label({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span style={{ fontFamily: mono, fontSize: 9.5, color: color ?? MUTED, whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}

function Header({ title, big, unit, sub }: { title: string; big: string; unit: string; sub: string }) {
  return (
    <div style={{ width: 186, flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontFamily: mono, fontSize: 10, letterSpacing: 1, color: ACCENT }}>{title}</span>
      <div style={{ fontFamily: mono, fontSize: 27, color: INK, lineHeight: 1.05 }}>
        {big} <span style={{ fontSize: 12, color: MUTED }}>{unit}</span>
      </div>
      <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, lineHeight: 1.35 }}>{sub}</span>
    </div>
  );
}

function LayerStrip() {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {Array.from({ length: A.num_hidden_layers }).map((_, i) => (
        <div
          key={i}
          style={{
            width: 5,
            height: 24,
            borderRadius: 1,
            background: i % 4 === 3 ? TEAL : `${MUTED}44`,
            border: `1px solid ${i % 4 === 3 ? TEAL : LINE}`,
          }}
        />
      ))}
    </div>
  );
}

export function ScaleScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const p1 = progressAt(frame, 6);
  const p2 = progressAt(frame, 96);
  const p3 = progressAt(frame, 186);
  const p4 = progressAt(frame, 256);

  const parts = [
    { key: 'embed', v: P.embedding, color: ACCENT, label: 'embedding' },
    { key: 'mlp', v: P.mlp, color: TEAL, label: 'MLP' },
    { key: 'attn', v: P.full_attention, color: WARM, label: 'full attn' },
    { key: 'rest', v: P.residual, color: VIOLET, label: 'linear + vision' },
  ];

  const caption =
    stage === 1
      ? tr(
          locale,
          '参数量从 config 拆出来：embedding 占 10.5%，MLP 占 50%，full attention 只有 3.5%，其余是 24 层线性注意力 + 视觉塔。',
          'Parameters come out of config: embedding 10.5%, MLP 50%, full attention only 3.5%, the rest is 24 linear-attention layers + the vision tower.',
        )
      : stage === 2
        ? tr(
            locale,
            '训练算力 ≈ 6ND：1T token 要 5.79e22 FLOPs，约 4.07 万 H100·小时（512 卡 ≈ 79 小时）。',
            'Training compute ≈ 6ND: 1T tokens cost 5.79e22 FLOPs, about 40.7k H100-hours (≈79 h on 512 GPUs).',
          )
        : stage === 3
          ? tr(
              locale,
              '显存 = 参数 × 字节/参数：4bit 4.8GB、bf16 19.3GB、AdamW 训练 154GB（未含激活）。',
              'Memory = params × bytes/param: 4bit 4.8GB, bf16 19.3GB, AdamW training 154GB (before activations).',
            )
          : tr(
              locale,
              '上下文是 KV 账单：32 KiB/token，256K 要 8 GiB；8 层 full attention 才存 KV，线性层只留固定状态。',
              'Context is a KV bill: 32 KiB/token, 8 GiB at 256K; only 8 full-attention layers store KV, linear layers keep fixed state.',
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

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>3.7</span>
          <span style={{ fontSize: 19, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {tr(locale, '规模与算力 · params × tokens × FLOPs', 'Scale & compute · params × tokens × FLOPs')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          {scale.model} · config.json + safetensors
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
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* 1 · params */}
          <Band active={stage === 1}>
            <Header
              title="PARAMS"
              big={B(P.total)}
              unit="params"
              sub={`${A.num_hidden_layers} layers · ${A.full_attention_layers} full / ${A.linear_attention_layers} linear · vocab ${nf(A.vocab_size)}`}
            />
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ display: 'flex', height: 28, borderRadius: 4, overflow: 'hidden', background: '#1A2330' }}>
                {parts.map((p) => (
                  <div
                    key={p.key}
                    style={{
                      width: `${(p.v / P.total) * p1 * 100}%`,
                      height: '100%',
                      background: p.color,
                      opacity: 0.9,
                    }}
                  />
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 14px' }}>
                {parts.map((p) => (
                  <div key={p.key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 7, height: 7, borderRadius: 2, background: p.color, flex: 'none' }} />
                    <Label>{p.label}</Label>
                    <span style={{ fontFamily: mono, fontSize: 10, color: INK, marginLeft: 'auto' }}>{B(p.v)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ width: 250, flex: 'none', display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
              <Label>{tr(locale, '32 层 = 8 full + 24 linear', '32 layers = 8 full + 24 linear')}</Label>
              <LayerStrip />
              <Label>V·d + L·3·d·F + …</Label>
            </div>
          </Band>

          {/* 2 · compute */}
          <Band active={stage === 2}>
            <Header
              title="COMPUTE"
              big={C.train_flops.toExponential(2)}
              unit="FLOPs"
              sub={`6·N·D · D = 1T tokens`}
            />
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ display: 'flex', height: 26, borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: `${(2 / 6) * p2 * 100}%`, background: `${ACCENT}cc` }} />
                <div style={{ width: `${(4 / 6) * p2 * 100}%`, background: `${TEAL}cc` }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <Label color={ACCENT}>forward 2N</Label>
                <Label color={TEAL}>backward 4N</Label>
                <Label>{tr(locale, '每 token', 'per token')}</Label>
              </div>
              <div style={{ fontFamily: mono, fontSize: 10.5, color: '#C9D2E0' }}>
                {nf(Math.round(C.h100_hours))} H100-h @ {Math.round(C.mfu * 100)}% MFU · 512 GPUs ≈{' '}
                {Math.round(C.gpus_512_hours)} h
              </div>
            </div>
            <div style={{ width: 200, flex: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(16, 7px)', gap: 3 }}>
                {Array.from({ length: 128 }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: 1,
                      background: `${TEAL}${i < Math.round(128 * p2) ? 'cc' : '22'}`,
                    }}
                  />
                ))}
              </div>
              <Label>{tr(locale, '512 H100 · 每格 4 卡', '512 H100s · 4 per dot')}</Label>
              <Label>Chinchilla 20 tok/param</Label>
              <Label>≈ {(C.chinchilla_tokens / 1e9).toFixed(0)}B tokens</Label>
            </div>
          </Band>

          {/* 3 · memory */}
          <Band active={stage === 3}>
            <Header
              title="MEMORY"
              big={M.train_adamw_gb.toFixed(0)}
              unit="GB train"
              sub={`16 B / param · activations excluded`}
            />
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                { label: '4bit infer', v: M.infer_4bit_gb, color: TEAL },
                { label: 'bf16 infer', v: M.infer_bf16_gb, color: ACCENT },
                { label: 'AdamW train', v: M.train_adamw_gb, color: WARM },
              ].map((r) => (
                <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontFamily: mono, fontSize: 10, color: MUTED, width: 90, flex: 'none' }}>{r.label}</span>
                  <div style={{ flex: 1, height: 14, background: '#1A2330', borderRadius: 3, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${(r.v / M.train_adamw_gb) * p3 * 100}%`,
                        minWidth: 2,
                        height: '100%',
                        background: r.color,
                      }}
                    />
                  </div>
                  <span style={{ fontFamily: mono, fontSize: 10.5, color: INK, width: 62, textAlign: 'right', flex: 'none' }}>
                    {r.v.toFixed(1)} GB
                  </span>
                </div>
              ))}
            </div>
            <div style={{ width: 250, flex: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Label>{tr(locale, '训练时每个参数的 16 字节', '16 bytes per parameter while training')}</Label>
              <div style={{ display: 'flex', height: 18, borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: `${(2 / 16) * p3 * 100}%`, background: ACCENT }} />
                <div style={{ width: `${(2 / 16) * p3 * 100}%`, background: TEAL }} />
                <div style={{ width: `${(4 / 16) * p3 * 100}%`, background: WARM }} />
                <div style={{ width: `${(4 / 16) * p3 * 100}%`, background: VIOLET }} />
                <div style={{ width: `${(4 / 16) * p3 * 100}%`, background: PINK }} />
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Label color={ACCENT}>w 2</Label>
                <Label color={TEAL}>g 2</Label>
                <Label color={WARM}>master 4</Label>
                <Label color={VIOLET}>m 4</Label>
                <Label color={PINK}>v 4</Label>
              </div>
            </div>
          </Band>

          {/* 4 · KV cache */}
          <Band active={stage === 4}>
            <Header
              title="CONTEXT"
              big={`${K.kib_per_token}`}
              unit="KiB / token"
              sub={`2·8·4·256·2 bytes · ctx ${(K.context / 1024).toFixed(0)}K`}
            />
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                { label: '4K', v: K.ctx_4k_gib },
                { label: '32K', v: K.ctx_32k_gib },
                { label: '256K', v: K.ctx_gib },
              ].map((r) => (
                <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontFamily: mono, fontSize: 10, color: MUTED, width: 40, flex: 'none' }}>{r.label}</span>
                  <div style={{ flex: 1, height: 12, background: '#1A2330', borderRadius: 3, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${(r.v / K.ctx_gib) * p4 * 100}%`,
                        minWidth: 2,
                        height: '100%',
                        background: `${TEAL}cc`,
                      }}
                    />
                  </div>
                  <span style={{ fontFamily: mono, fontSize: 10.5, color: INK, width: 58, textAlign: 'right', flex: 'none' }}>
                    {r.v < 1 ? `${(r.v * 1024).toFixed(0)} MiB` : `${r.v.toFixed(1)} GiB`}
                  </span>
                </div>
              ))}
            </div>
            <div style={{ width: 250, flex: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Label>{tr(locale, '只有 full-attention 层存 KV', 'only full-attention layers store KV')}</Label>
              <LayerStrip />
              <Label>all-32 full → {K.all_full_layers_ctx_gib} GiB</Label>
            </div>
          </Band>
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
              background: stage === 4 ? VIOLET : stage === 3 ? WARM : stage === 2 ? TEAL : ACCENT,
              flex: 'none',
            }}
          />
          <span style={{ fontSize: 12, lineHeight: 1.4, color: '#C9D2E0', minWidth: 0 }}>{caption}</span>
        </div>

        <div style={{ flex: 'none', fontFamily: mono, fontSize: 8, color: MUTED, opacity: 0.85 }}>
          {tr(
            locale,
            'code: config.json + HF safetensors · 真实 Qwen3.5-9B 数值',
            'code: config.json + HF safetensors · real Qwen3.5-9B numbers',
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}
