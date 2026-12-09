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

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const reveal = (frame: number, start: number, dur = 16) => clamp01((frame - start) / dur);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

// 「验证强度」旋钮：vibe 靠右；step4 稍微拉回（保留护栏）
const KF: [number, number][] = [
  [0, 80],
  [250, 80],
  [292, 62],
];
const knobPos = (f: number) => {
  if (f >= 292) return 62;
  for (let i = 0; i < KF.length - 1; i++) {
    const [fa, pa] = KF[i];
    const [fb, pb] = KF[i + 1];
    if (f <= fb) return pa + (pb - pa) * easeOut((f - fa) / (fb - fa));
  }
  return 62;
};

function Pill({ children, color }: { children: ReactNode; color: string }) {
  return (
    <div
      style={{
        boxSizing: 'border-box',
        width: '100%',
        minWidth: 0,
        border: `1px solid ${color}55`,
        background: `${color}14`,
        borderRadius: 7,
        padding: '5px 9px',
        fontFamily: mono,
        fontSize: 11,
        color: INK,
        textAlign: 'center',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {children}
    </div>
  );
}

function Arr({ label }: { label?: string }) {
  return (
    <div
      style={{
        flex: 'none',
        textAlign: 'center',
        fontFamily: mono,
        fontSize: 11,
        lineHeight: 1.2,
        color: MUTED,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      ↓{label ? <span style={{ fontSize: 9, marginLeft: 4 }}>{label}</span> : null}
    </div>
  );
}

function Card({
  title,
  sub,
  control,
  color,
  active,
  children,
  footer,
}: {
  title: string;
  sub: string;
  control: string;
  color: string;
  active: boolean;
  children: ReactNode;
  footer: string;
}) {
  return (
    <div
      style={{
        flex: '1 1 0',
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        background: PANEL,
        border: `1px solid ${active ? color : LINE}`,
        borderRadius: 10,
        padding: 12,
        boxShadow: active ? `0 0 0 1px ${color}22, 0 12px 28px ${color}1c` : 'none',
        opacity: active ? 1 : 0.66,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0, flex: 'none' }}>
        <span
          style={{
            fontFamily: mono,
            fontSize: 12,
            letterSpacing: 1,
            color: active ? color : MUTED,
            flex: 'none',
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontSize: 10,
            color: MUTED,
            minWidth: 0,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {sub}
        </span>
        <span
          style={{
            marginLeft: 'auto',
            flex: 'none',
            fontFamily: mono,
            fontSize: 9,
            color: active ? color : MUTED,
            border: `1px solid ${active ? color : LINE}44`,
            borderRadius: 999,
            padding: '2px 7px',
            whiteSpace: 'nowrap',
          }}
        >
          {control}
        </span>
      </div>
      {children}
      <span style={{ flex: 'none', fontFamily: mono, fontSize: 10, color: MUTED }}>
        {footer}
      </span>
    </div>
  );
}

export function VibeCodingScene({ locale = 'zh' }: SceneProps) {
  const frame = useCurrentFrame();

  const stage = frame < 90 ? 1 : frame < 180 ? 2 : frame < 250 ? 3 : 4;
  const pos = knobPos(frame);
  const vibeIn = reveal(frame, 14, 18);
  const riskIn = reveal(frame, 186, 16);
  const guardIn = reveal(frame, 256, 16);

  const caption =
    stage === 1
      ? tr(
          locale,
          'Vibe Coding：把写代码交给 agent——你描述意图，它改代码、跑起来，你看行为对不对再继续，而不是逐行抠 diff',
          'Vibe coding: hand the coding to an agent — you describe intent, it edits and runs the code, you watch whether the behavior is right, instead of poring over every diff',
        )
      : stage === 2
        ? tr(
            locale,
            '这个循环靠整套 harness：工具执行、沙箱与权限、MCP / skills 接能力、子代理并行——正是 5.1–5.7 叠起来的东西',
            'The loop rides the whole harness: tool execution, sandbox and permissions, MCP / skills for capabilities, subagents for parallelism — 5.1–5.7 stacked up',
          )
        : stage === 3
          ? tr(
              locale,
              '适合原型、探索、一次性脚本、UI 微调；生产 / 安全 / 关键路径上要当心：错误会悄悄进库',
              'Great for prototypes, exploration, throwaway scripts, UI tweaks; be careful on production / security / critical paths, where bugs slip in quietly',
            )
          : tr(
              locale,
              '不是不要工程纪律：留测试、沙箱、版本控制、小步 diff，关键路径仍要读；vibe 的是速度，不是责任心',
              'Not an excuse to drop engineering discipline: keep tests, sandbox, version control, small diffs, and still read the critical paths; vibe the speed, not the responsibility',
            );

  const dotColor = stage === 3 ? WARM : stage === 4 ? ACCENT : TEAL;

  const chips =
    stage < 3
      ? ['harness 5.4', 'tools 5.1', 'MCP 5.5', 'skills 5.6', 'subagents 5.7']
      : stage === 3
        ? [tr(locale, '原型 / 探索 ✓', 'prototype / exploration ✓'), tr(locale, '生产 / 安全 ⚠', 'prod / security ⚠')]
        : [
            tr(locale, 'tests', 'tests'),
            tr(locale, 'sandbox / 权限', 'sandbox / permissions'),
            tr(locale, 'version control', 'version control'),
            tr(locale, '读关键路径', 'read critical paths'),
          ];
  const chipColor = stage === 3 ? [TEAL, WARM] : stage === 4 ? ACCENT : MUTED;
  const stripLabel =
    stage < 3 ? 'stack' : stage === 3 ? tr(locale, 'risk', 'risk') : tr(locale, 'guardrails', 'guardrails');

  return (
    <AbsoluteFill
      style={{
        background: BG,
        isolation: 'isolate',
        color: INK,
        fontFamily: sans,
        padding: 44,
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
          gap: 16,
          flex: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, minWidth: 0, flex: 1 }}>
          <span style={{ fontFamily: mono, fontSize: 20, color: ACCENT, letterSpacing: 2 }}>5.8</span>
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, 'Vibe Coding', 'Vibe coding')}
          </span>
        </div>
        <span
          style={{
            fontFamily: mono,
            fontSize: 11,
            color: MUTED,
            flex: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          {tr(locale, 'describe → run → watch', 'describe → run → watch')}
        </span>
      </div>

      <div style={{ height: 1, background: LINE, margin: '18px 0' }} />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          background: `linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0) 42%), ${CARD}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.26), inset 0 1px 0 rgba(255,255,255,0.05)',
          border: `1px solid ${LINE}`,
          borderRadius: 12,
          padding: 16,
        }}
      >
        <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 12 }}>
          {/* CLASSIC */}
          <Card
            title="CLASSIC"
            sub={tr(locale, '逐行写、逐行读', 'write and read line by line')}
            control="human"
            color={MUTED}
            active={false}
            footer={tr(locale, 'control: 你盯每一行', 'control: you watch every line')}
          >
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Pill color={MUTED}>{tr(locale, '你写代码', 'you write the code')}</Pill>
              <Arr />
              <Pill color={MUTED}>{tr(locale, '你读 diff', 'you read the diff')}</Pill>
              <Arr />
              <Pill color={MUTED}>{tr(locale, '你提交', 'you commit')}</Pill>
            </div>
          </Card>

          {/* VIBE */}
          <Card
            title="VIBE"
            sub={tr(locale, '说意图，看行为', 'describe intent, watch behavior')}
            control={tr(locale, 'taste + 行为', 'taste + behavior')}
            color={ACCENT}
            active
            footer={tr(locale, '↺ prompt → run → observe', '↺ prompt → run → observe')}
          >
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 6,
                opacity: vibeIn,
                transform: `translateY(${(1 - vibeIn) * 6}px)`,
              }}
            >
              <Pill color={ACCENT}>{tr(locale, '你描述意图', 'you describe intent')}</Pill>
              <Arr label={tr(locale, '自然语言', 'natural language')} />
              <Pill color={ACCENT}>{tr(locale, 'agent 改代码 + 跑起来', 'agent edits + runs')}</Pill>
              <Arr />
              <Pill color={TEAL}>{tr(locale, "你看行为对不对", 'you watch if it works')}</Pill>
              <div
                style={{
                  textAlign: 'center',
                  fontFamily: mono,
                  fontSize: 10,
                  color: TEAL,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                ↺ {tr(locale, '继续描述，直到对', 'keep describing until right')}
              </div>
            </div>
          </Card>
        </div>

        {/* 验证强度谱：读 diff ←→ 看行为 */}
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              flex: 'none',
              fontFamily: mono,
              fontSize: 10,
              color: pos < 50 ? MUTED : '#C9D2E0',
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, '逐行读 diff', 'read every diff')}
          </span>
          <div style={{ position: 'relative', flex: 1, minWidth: 0, height: 18 }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: '50%',
                height: 3,
                transform: 'translateY(-50%)',
                borderRadius: 2,
                background: `linear-gradient(90deg, ${MUTED}55, ${ACCENT}66, ${TEAL}66)`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: `${pos}%`,
                top: '50%',
                transform: 'translate(-50%,-50%)',
                width: 13,
                height: 13,
                borderRadius: '50%',
                background: pos > 60 ? TEAL : ACCENT,
                boxShadow: `0 0 12px ${pos > 60 ? TEAL : ACCENT}`,
              }}
            />
          </div>
          <span
            style={{
              flex: 'none',
              fontFamily: mono,
              fontSize: 10,
              color: pos >= 50 ? TEAL : MUTED,
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, 'accept all · 看行为', 'accept all · judge by behavior')}
          </span>
        </div>

        {/* 动态底条：stack / risk / guardrails */}
        <div
          style={{
            flex: 'none',
            borderTop: `1px solid ${LINE}`,
            paddingTop: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              fontFamily: mono,
              fontSize: 11,
              letterSpacing: 1,
              color: MUTED,
              flex: 'none',
            }}
          >
            {stripLabel}
          </span>
          {chips.map((c, i) => {
            const o = stage === 3 ? riskIn : stage === 4 ? guardIn : 1;
            const color = Array.isArray(chipColor) ? chipColor[i] ?? MUTED : chipColor;
            return (
              <span
                key={c}
                style={{
                  opacity: o,
                  transform: `translateY(${(1 - o) * 4}px)`,
                  fontFamily: mono,
                  fontSize: 10,
                  color,
                  border: `1px solid ${color}33`,
                  background: PANEL,
                  borderRadius: 6,
                  padding: '3px 7px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '100%',
                }}
              >
                {c}
              </span>
            );
          })}
          <span
            style={{
              marginLeft: 'auto',
              flex: 'none',
              fontFamily: mono,
              fontSize: 10,
              color: stage === 4 ? ACCENT : MUTED,
              opacity: stage === 4 ? 1 : 0.5,
              whiteSpace: 'nowrap',
            }}
          >
            {tr(locale, 'vibe 速度，不 vibe 责任', 'vibe the speed, not the responsibility')}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 13,
            lineHeight: 1.4,
            color: '#C9D2E0',
            flex: 'none',
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: dotColor,
              flex: 'none',
            }}
          />
          <span style={{ minWidth: 0 }}>{caption}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
