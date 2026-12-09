import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type RefObject,
} from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import type { Atom } from '../atoms/types';
import { CodePanel } from './CodePanel';

function useSize(ref: RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setSize({ w: Math.round(r.width), h: Math.round(r.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

export function Stage({ atom }: { atom: Atom }) {
  const { meta, Scene } = atom;
  const playerRef = useRef<PlayerRef>(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);

  // 让构图比例跟随实际左栏，消掉黑边；高度固定 1000 保持字号相对一致
  const vizRef = useRef<HTMLDivElement>(null);
  const vizSize = useSize(vizRef);
  const compH = 1000;
  const compW =
    vizSize.h > 0
      ? Math.max(640, Math.min(1800, Math.round((compH * vizSize.w) / vizSize.h)))
      : 1000;

  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;

    const onFrame = (e: { detail: { frame: number } }) => setFrame(e.detail.frame);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);

    p.addEventListener('frameupdate', onFrame);
    p.addEventListener('play', onPlay);
    p.addEventListener('pause', onPause);

    return () => {
      p.removeEventListener('frameupdate', onFrame);
      p.removeEventListener('play', onPlay);
      p.removeEventListener('pause', onPause);
    };
  }, []);

  const { steps, durationInFrames } = meta;

  const activeIndex = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < steps.length; i++) {
      if (frame >= steps[i].from) idx = i;
    }
    return idx;
  }, [frame, steps]);

  const seekToStep = (i: number) => {
    const p = playerRef.current;
    if (!p) return;
    const clamped = Math.max(0, Math.min(steps.length - 1, i));
    p.pause();
    p.seekTo(steps[clamped].at);
    setFrame(steps[clamped].at);
  };

  const seekToFrame = (f: number) => {
    const p = playerRef.current;
    if (!p) return;
    p.pause();
    p.seekTo(f);
    setFrame(f);
  };

  const togglePlay = () => {
    const p = playerRef.current;
    if (!p) return;
    if (playing) p.pause();
    else p.play();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekToStep(activeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekToStep(activeIndex - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const activeLines = steps[activeIndex]?.lines ?? [];

  return (
    <section className="stage-wrap">
      <div className="stage">
        <div className="viz" ref={vizRef}>
          <Player
            ref={playerRef}
            component={Scene as FC}
            durationInFrames={durationInFrames}
            fps={meta.fps}
            compositionWidth={compW}
            compositionHeight={compH}
            style={{ width: '100%', height: '100%' }}
            controls={false}
            loop
          />
        </div>

        {/* 桌面：最右侧竖排按钮；窄屏：变横排，位于动画与代码之间 */}
        <div className="rail">
          <button
            className="btn"
            onClick={() => seekToStep(activeIndex - 1)}
            disabled={activeIndex === 0}
          >
            ‹ 上一步
          </button>
          <button
            className="btn btn-play"
            onClick={togglePlay}
            aria-label={playing ? '暂停' : '播放'}
          >
            {playing ? '⏸' : '▶'}
          </button>
          <button
            className="btn"
            onClick={() => seekToStep(activeIndex + 1)}
            disabled={activeIndex === steps.length - 1}
          >
            下一步 ›
          </button>

          <div className="dots rail-dots">
            {steps.map((s, i) => (
              <button
                key={i}
                className={`dot${i === activeIndex ? ' is-active' : ''}`}
                onClick={() => seekToStep(i)}
                aria-label={`第 ${i + 1} 步：${s.note}`}
              />
            ))}
          </div>
        </div>

        <div className="code">
          <div className="code-head">
            <span className="code-file">{meta.slug}.py</span>
            <span className="badge">Python</span>
          </div>
          <CodePanel
            code={meta.code}
            activeLines={activeLines}
            output={meta.outputs?.[activeIndex]}
            step={activeIndex + 1}
            cells={meta.cells}
            activeIndex={activeIndex}
          />
        </div>

        <div className="foot">
          <div className="note">
            <span className="note-index">
              {activeIndex + 1}/{steps.length}
            </span>
            {steps[activeIndex]?.note}
          </div>
          <input
            className="progress"
            type="range"
            min={0}
            max={durationInFrames - 1}
            value={Math.round(frame)}
            onChange={(e) => seekToFrame(Number(e.target.value))}
            aria-label="时间轴"
          />
        </div>
      </div>
    </section>
  );
}
