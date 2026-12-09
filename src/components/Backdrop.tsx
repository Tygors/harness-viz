import { useCurrentFrame } from 'remotion';

/**
 * 共享的环境背景：径向辉光 + 细网格 + 暗角，缓慢漂移。
 * 放在每个 Scene 的 AbsoluteFill 里、zIndex=-1，位于内容之下、底色之上。
 * 纯 useCurrentFrame 驱动，渲染确定性。
 */
export function Backdrop() {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const ax = Math.sin(t * 0.35) * 26;
  const ay = Math.cos(t * 0.28) * 22;
  const bx = Math.cos(t * 0.22) * 30;
  const by = Math.sin(t * 0.31) * 24;
  const pulse = 0.8 + 0.2 * Math.sin(t * 0.6);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: -1,
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: '72%',
          height: '72%',
          left: `calc(6% + ${ax}px)`,
          top: `calc(-14% + ${ay}px)`,
          background:
            'radial-gradient(closest-side, rgba(76,125,255,0.30), rgba(76,125,255,0) 72%)',
          opacity: pulse,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '66%',
          height: '66%',
          right: `calc(2% - ${bx}px)`,
          bottom: `calc(-16% - ${by}px)`,
          background:
            'radial-gradient(closest-side, rgba(242,184,75,0.20), rgba(242,184,75,0) 72%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: -140,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          transform: `translate(${ax * 0.4}px, ${ay * 0.4}px)`,
          maskImage:
            'radial-gradient(circle at 50% 42%, black 0%, transparent 78%)',
          WebkitMaskImage:
            'radial-gradient(circle at 50% 42%, black 0%, transparent 78%)',
          opacity: 0.9,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: -200,
          background:
            'linear-gradient(115deg, transparent 42%, rgba(255,255,255,0.035) 50%, transparent 58%)',
          transform: `translateX(${Math.sin(t * 0.25) * 18}%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(120% 120% at 50% 45%, transparent 52%, rgba(0,0,0,0.55) 100%)',
        }}
      />
    </div>
  );
}
