/**
 * Flat IDE surface. The content carries the visual, not the background.
 */
export function Backdrop() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: -1,
        background:
          'radial-gradient(120% 55% at 50% -18%, rgba(255,255,255,0.035), transparent 62%)',
      }}
    />
  );
}
