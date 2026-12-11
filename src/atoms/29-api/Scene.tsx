import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

import { Backdrop } from '../../components/Backdrop';
import api from '../../data/api.json';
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

type Loc = {
  question: string;
  answer: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  chunks: string[];
  seconds: number;
};
type ErrorRow = { status: number; reason: string; body: unknown };
type Data = {
  protocol: { name: string; endpoint: string; stream: string; auth: string; source: string };
  request: { model: string; stream: boolean; temperature: number; max_tokens: number };
  locales: { en: Loc; zh: Loc };
  errors: ErrorRow[];
  retry: { max_attempts: number; base_ms: number; factor: number; jitter: string };
  cost: { rule: string };
};
const DATA = api as unknown as Data;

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
    <div style={{ width: 148, flex: 'none', display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 0.9, color: ACCENT }}>{title}</span>
      <div style={{ fontFamily: mono, fontSize: 23, color: INK, lineHeight: 1.05 }}>
        {big} <span style={{ fontSize: 10, color: MUTED }}>{unit}</span>
      </div>
      <span style={{ fontFamily: mono, fontSize: 8.5, color: MUTED, lineHeight: 1.35 }}>{sub}</span>
    </div>
  );
}

function jsonLine(line: string, i: number) {
  const key = line.match(/^\s*"([^"]+)":/);
  const color = key
    ? ['model', 'messages', 'stream', 'temperature', 'max_tokens'].includes(key[1])
      ? WARM
      : TEAL
    : MUTED;
  return (
    <div key={i} style={{ whiteSpace: 'pre' }}>
      <span style={{ color }}>{line}</span>
    </div>
  );
}

export function ApiScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();
  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const p1 = progressAt(frame, 6);
  const p2 = progressAt(frame, 96);
  const p3 = progressAt(frame, 186);
  const p4 = progressAt(frame, 256);

  const loc = DATA.locales[locale];
  const reqLines = [
    `POST /v1/chat/completions`,
    `Authorization: Bearer $OPENAI_API_KEY`,
    `Content-Type: application/json`,
    ``,
    `{`,
    `  "model": "${DATA.request.model}",`,
    `  "messages": [`,
    `    {"role": "user", "content": "${loc.question}"}`,
    `  ],`,
    `  "stream": true,`,
    `  "temperature": ${DATA.request.temperature},`,
    `  "max_tokens": ${DATA.request.max_tokens}`,
    `}`,
  ];

  const retrySteps = [
    `${DATA.retry.base_ms} ms`,
    `${DATA.retry.base_ms * DATA.retry.factor} ms`,
    `${DATA.retry.base_ms * DATA.retry.factor ** 2} ms`,
    `${DATA.retry.base_ms * DATA.retry.factor ** 3} ms`,
  ];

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
          <span style={{ fontFamily: mono, fontSize: 18, color: ACCENT, letterSpacing: 2 }}>4.2</span>
          <span style={{ fontSize: 19, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {tr(locale, 'API / API Key · 模型在别人的服务器上', 'API / API key · the model runs elsewhere')}
          </span>
        </div>
        <span style={{ fontFamily: mono, fontSize: 9, color: MUTED, flex: 'none', whiteSpace: 'nowrap' }}>
          OpenAI Chat Completions · SSE · Qwen3.5-9B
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
        {/* 1 · endpoint + key */}
        <Band active={stage === 1}>
          <Header
            title="ENDPOINT"
            big="1"
            unit={tr(locale, '次 POST', 'POST')}
            sub={DATA.protocol.endpoint}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4, padding: '7px 9px', border: `1px solid ${ACCENT}`, borderRadius: 7, background: '#0A0F16', opacity: p1 }}>
              <Label color={ACCENT}>{tr(locale, '客户端', 'client')}</Label>
              <span style={{ fontFamily: mono, fontSize: 9, color: '#C9D2E0' }}>OpenAI(base_url=…)</span>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <Chip text="api_key=env" color={TEAL} filled />
                <Chip text="stream=true" color={VIOLET} />
              </div>
            </div>
            <div style={{ width: 62, flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, opacity: p1 }}>
              <span style={{ fontFamily: mono, fontSize: 16, color: WARM }}>→</span>
              <Label>HTTPS</Label>
            </div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4, padding: '7px 9px', border: `1px solid ${WARM}`, borderRadius: 7, background: '#0A0F16', opacity: p1 }}>
              <Label color={WARM}>{tr(locale, '服务端', 'server')}</Label>
              <span style={{ fontFamily: mono, fontSize: 9, color: '#C9D2E0' }}>/v1/chat/completions</span>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <Chip text="Bearer $KEY" color={WARM} filled />
                <Chip text="429 / 5xx" color={PINK} />
              </div>
            </div>
          </div>
          <div style={{ width: 154, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={ACCENT}>{tr(locale, 'key 放哪', 'where the key goes')}</Label>
            <span style={{ fontFamily: mono, fontSize: 8.5, color: TEAL }}>Authorization: Bearer …</span>
            <Label color={PINK}>{tr(locale, '不进代码 / URL / git', 'not code / URL / git')}</Label>
            <Label>{tr(locale, '换 base_url 即换供应商', 'change base_url')}</Label>
          </div>
        </Band>

        {/* 2 · request */}
        <Band active={stage === 2}>
          <Header
            title="REQUEST"
            big={`${loc.prompt_tokens}`}
            unit={tr(locale, 'prompt token', 'prompt tokens')}
            sub={`model + messages + sampling`}
          />
          <div
            style={{
              flex: 1,
              minWidth: 0,
              minHeight: 0,
              overflow: 'hidden',
              border: `1px solid ${LINE}`,
              borderRadius: 7,
              background: '#080C12',
              padding: '6px 9px',
              opacity: p2,
            }}
          >
            <div style={{ fontFamily: mono, fontSize: 8.6, lineHeight: 1.38, color: '#C9D2E0' }}>
              {reqLines.map((line, i) => jsonLine(line, i))}
            </div>
          </div>
          <div style={{ width: 154, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={WARM}>model</Label>
            <span style={{ fontFamily: mono, fontSize: 8.5, color: INK }}>{DATA.request.model}</span>
            <Label color={VIOLET}>messages[]</Label>
            <Label>
              {tr(locale, '角色 + 内容', 'role + content')}
            </Label>
            <Label color={TEAL}>
              temp {DATA.request.temperature} · max {DATA.request.max_tokens}
            </Label>
          </div>
        </Band>

        {/* 3 · stream */}
        <Band active={stage === 3}>
          <Header
            title="STREAM"
            big={`${loc.completion_tokens}`}
            unit={tr(locale, 'completion token', 'completion tokens')}
            sub={`text/event-stream · ${loc.seconds.toFixed(2)} s`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {loc.chunks.map((c, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 6,
                  opacity: progressAt(frame, 190 + i * 8),
                  minWidth: 0,
                }}
              >
                <span style={{ flex: 'none' }}>
                  <Chip text={`data: ${i + 1}/${loc.chunks.length}`} color={ACCENT} />
                </span>
                <span style={{ fontFamily: mono, fontSize: 8.7, lineHeight: 1.35, color: '#DDE4EE', wordBreak: 'break-word' }}>
                  {c.trim()}
                </span>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 1 }}>
              <Chip text="data: [DONE]" color={TEAL} filled />
              <Label>
                {tr(locale, 'usage ', 'usage ')}
                {loc.prompt_tokens}+{loc.completion_tokens}={loc.total_tokens} tok
              </Label>
            </div>
          </div>
          <div style={{ width: 154, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={ACCENT}>{tr(locale, '流式 = 逐帧 delta', 'stream = delta frames')}</Label>
            <Label>{tr(locale, '首字更快，总账不变', 'faster first token')}</Label>
            <Label color={TEAL}>{tr(locale, '完成后给 usage', 'usage arrives at the end')}</Label>
          </div>
        </Band>

        {/* 4 · errors */}
        <Band active={stage === 4}>
          <Header
            title="ERRORS"
            big={`${DATA.errors.length}`}
            unit={tr(locale, '类状态', 'status classes')}
            sub={`retry ${DATA.retry.max_attempts}x · ${DATA.retry.jitter} jitter`}
          />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {DATA.errors.map((e, i) => {
              const color = e.status === 401 ? PINK : e.status === 429 ? WARM : VIOLET;
              return (
                <div
                  key={e.status}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    opacity: progressAt(frame, 260 + i * 7),
                  }}
                >
                  <span style={{ width: 34, flex: 'none' }}>
                    <Label color={color}>{e.status}</Label>
                  </span>
                  <span style={{ width: 92, flex: 'none' }}>
                    <Label>{e.reason}</Label>
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ height: 8, background: '#182230', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ width: `${p4 * 100}%`, height: '100%', background: color, opacity: 0.8 }} />
                    </div>
                  </div>
                  <span style={{ flex: 'none' }}>
                    <Chip
                      text={
                        e.status === 401
                          ? tr(locale, '不重试', 'no retry')
                          : e.status === 429
                            ? tr(locale, '退避重试', 'backoff')
                            : tr(locale, '可重试', 'retry')
                      }
                      color={color}
                    />
                  </span>
                </div>
              );
            })}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 1 }}>
              <Label>{tr(locale, '退避', 'backoff')}</Label>
              {retrySteps.map((s, i) => (
                <Chip key={s} text={s} color={i === retrySteps.length - 1 ? TEAL : MUTED} />
              ))}
              <span style={{ marginLeft: 'auto' }}>
                <Label color={WARM}>{DATA.cost.rule}</Label>
              </span>
            </div>
          </div>
          <div style={{ width: 148, flex: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Label color={PINK}>401 invalid_api_key</Label>
            <Label color={WARM}>429 rate_limit_exceeded</Label>
            <Label color={VIOLET}>5xx internal_error</Label>
            <Label>{tr(locale, '可重试 vs 永久', 'retryable vs permanent')}</Label>
          </div>
        </Band>
      </div>
    </AbsoluteFill>
  );
}
