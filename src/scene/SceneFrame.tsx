import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';

import { Backdrop } from '../components/Backdrop';
import { fonts, palette, space } from './theme';

export function SceneFrame({
  kicker,
  aside,
  children,
  footer,
  padding = space.xl,
  gap = space.md,
  backdrop = true,
  style,
}: {
  kicker?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  padding?: number;
  gap?: number;
  backdrop?: boolean;
  style?: CSSProperties;
}) {
  return (
    <AbsoluteFill
      style={{
        background: palette.bg,
        color: palette.ink,
        fontFamily: fonts.sans,
        isolation: 'isolate',
        display: 'flex',
        flexDirection: 'column',
        padding,
        gap,
        ...style,
      }}
    >
      {backdrop && <Backdrop />}
      {(kicker || aside) && (
        <header
          style={{
            flex: 'none',
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: space.md,
            minWidth: 0,
          }}
        >
          <div
            style={{
              fontFamily: fonts.mono,
              fontSize: 11,
              lineHeight: 1.3,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: palette.muted,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {kicker}
          </div>
          {aside}
        </header>
      )}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          gap,
        }}
      >
        {children}
      </div>
      {footer}
    </AbsoluteFill>
  );
}
