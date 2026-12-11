import type { CSSProperties, ReactNode } from 'react';

import { fonts, palette, radius, space, type } from './theme';

export function Panel({
  children,
  active = false,
  tone = palette.border,
  pad = space.md,
  style,
}: {
  children: ReactNode;
  active?: boolean;
  tone?: string;
  pad?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        minWidth: 0,
        minHeight: 0,
        padding: pad,
        background: active ? palette.surface : palette.surfaceAlt,
        border: `1px solid ${active ? tone : palette.border}`,
        borderLeft: active ? `2px solid ${tone}` : `1px solid ${palette.border}`,
        borderRadius: radius.sm,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Label({
  children,
  tone = palette.muted,
  style,
}: {
  children: ReactNode;
  tone?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        fontFamily: fonts.mono,
        fontSize: type.micro,
        lineHeight: 1.4,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: tone,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Chip({
  children,
  tone = palette.muted,
  filled = false,
  style,
}: {
  children: ReactNode;
  tone?: string;
  filled?: boolean;
  style?: CSSProperties;
}) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 7px',
        borderRadius: 999,
        border: `1px solid ${filled ? tone : palette.border}`,
        background: filled ? `${tone}22` : 'transparent',
        color: filled ? tone : palette.muted,
        fontFamily: fonts.mono,
        fontSize: type.micro,
        lineHeight: 1.5,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </span>
  );
}

export function Stat({
  value,
  unit,
  label,
  tone = palette.ink,
  style,
}: {
  value: ReactNode;
  unit?: string;
  label: ReactNode;
  tone?: string;
  style?: CSSProperties;
}) {
  return (
    <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, ...style }}>
      <div
        style={{
          fontFamily: fonts.mono,
          fontSize: type.h2,
          lineHeight: 1.1,
          color: tone,
          whiteSpace: 'nowrap',
        }}
      >
        {value}
        {unit && <span style={{ fontSize: type.small, color: palette.muted, marginLeft: 3 }}>{unit}</span>}
      </div>
      <Label>{label}</Label>
    </div>
  );
}

export function Rule({ style }: { style?: CSSProperties }) {
  return (
    <div
      style={{
        flex: 'none',
        height: 1,
        background: palette.border,
        ...style,
      }}
    />
  );
}
