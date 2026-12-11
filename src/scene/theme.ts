/**
 * Shared visual tokens for every Scene.
 * Composition units equal CSS pixels, so these sizes are final rendered sizes.
 */

export const palette = {
  bg: '#1e1e1e',
  surface: '#252526',
  surfaceAlt: '#2d2d30',
  editor: '#1e1e1e',
  border: '#3c3c3c',
  borderSoft: '#2b2b2b',
  ink: '#d4d4d4',
  muted: '#9d9d9d',
  faint: '#6e6e6e',
  accent: '#007acc',
  accentBright: '#4daafc',
  selection: '#264f78',
  warm: '#dcdcaa',
  teal: '#4ec9b0',
  violet: '#c586c0',
  pink: '#d16d9e',
  rose: '#f48771',
  red: '#f44747',
  green: '#89d185',
  white: '#ffffff',
} as const;

export const type = {
  display: 30,
  h1: 26,
  h2: 20,
  h3: 16,
  body: 14,
  small: 12,
  micro: 11,
  mono: 13,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 4,
  md: 6,
} as const;

export const fonts = {
  sans:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
} as const;

/* Legacy aliases used by scenes while they migrate to the token names. */
export const BG = palette.bg;
export const CARD = palette.surface;
export const PANEL = palette.surfaceAlt;
export const LINE = palette.border;
export const INK = palette.ink;
export const MUTED = palette.muted;
export const ACCENT = palette.accent;
export const WARM = palette.warm;
export const TEAL = palette.teal;
export const VIOLET = palette.violet;
export const PINK = palette.pink;
export const ROSE = palette.rose;
export const RED = palette.red;
export const sans = fonts.sans;
export const mono = fonts.mono;
