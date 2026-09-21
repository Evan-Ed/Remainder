'use client';

// 放映模式的 DOM 层:黑边遮幅、字幕、逐格生长的数字、进度与退出
// 时间轴推进放在这里(单一驱动),Canvas 侧的镜头与着色器都读同一个 ref

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, X } from 'lucide-react';
import { samplePlayback, type PlaybackState, type PlaybackTimeline } from './canvas/playback';

interface PlaybackOverlayProps {
  playback: React.MutableRefObject<PlaybackState>;
  timeline: PlaybackTimeline;
  name: string;
  totalWeeks: number;
  duration: number;
  onExit: () => void;
}

export function PlaybackOverlay({ playback, timeline, name, totalWeeks, duration, onExit }: PlaybackOverlayProps) {
  const [beatIndex, setBeatIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const weekRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const lastIndex = useRef(-1);

  const beats = useMemo(() => timeline.beats, [timeline]);
  const current = beats[Math.min(beatIndex, beats.length - 1)];

  const finish = useCallback(() => {
    playback.current.active = false;
    onExit();
  }, [playback, onExit]);

  useEffect(() => {
    // 起手黑场 → 淡入
    playback.current.t = 0;
    lastIndex.current = -1;

    let raf = 0;
    let last = performance.now();

    // 切走标签页时 rAF 会停,回来时那一大段空档不能算进放映时间。
    // 除了这一种情况,其余都按真实流逝时间推进 —— 帧率再低也不能把整场放映拖慢。
    const onVisible = () => {
      if (!document.hidden) last = performance.now();
    };
    document.addEventListener('visibilitychange', onVisible);

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!playback.current.active) return;

      if (!paused) playback.current.t += dt;
      const t = playback.current.t;

      const s = samplePlayback(timeline, t);

      // 数字与进度条直接写 DOM,避免 60fps 触发 React 重渲染
      if (weekRef.current) weekRef.current.textContent = Math.round(s.reveal).toLocaleString('zh-CN');
      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(1, t / duration)})`;
      if (timeRef.current) {
        const left = Math.max(0, duration - t);
        timeRef.current.textContent = `${left.toFixed(1)}s`;
      }
      if (s.index !== lastIndex.current) {
        lastIndex.current = s.index;
        setBeatIndex(s.index);
      }
      if (t >= duration) {
        finish();
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [playback, timeline, duration, paused, finish]);

  // 放映期间:锁滚动、藏起章节内容和导航
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('cinema');
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.classList.remove('cinema');
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      {/* 黑场:起手与落幕 */}
      <motion.div
        className="absolute inset-0 bg-black"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 1.4, delay: 0.15 }}
      />

      {/* 遮幅 */}
      <motion.div
        className="absolute inset-x-0 top-0 bg-black"
        initial={{ height: 0 }}
        animate={{ height: '9vh' }}
        exit={{ height: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 bg-black"
        initial={{ height: 0 }}
        animate={{ height: '9vh' }}
        exit={{ height: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* 顶栏:片名 / 剩余计时 */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-[calc(9vh+18px)] flex items-center justify-between px-6 md:px-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 1 }}
      >
        <div className="text-[10px] uppercase tracking-[0.42em] text-ember-300/80">
          {name}的一生 · 4,420 周
        </div>
        <span ref={timeRef} className="font-mono text-[11px] text-white/35">
          {(duration - playback.current.t).toFixed(1)}s
        </span>
      </motion.div>

      {/* 字幕 */}
      <div className="absolute inset-x-0 bottom-[calc(9vh+64px)] px-8 md:px-16">
        <div className="mx-auto max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={beatIndex}
              initial={{ opacity: 0, y: 22, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            >
              {current.title && (
                <h3 className="font-serif text-4xl font-extralight leading-tight text-white md:text-6xl">{current.title}</h3>
              )}
              {current.sub && (
                <p className="mt-3 text-sm tracking-[0.18em] text-white/55 md:text-base">{current.sub}</p>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-baseline gap-3">
            <span ref={weekRef} className="font-serif text-2xl font-light tabular-nums text-ember-400 md:text-3xl">
              0
            </span>
            <span className="text-[11px] tracking-[0.24em] text-white/40">周已点亮 / 共 {totalWeeks.toLocaleString('zh-CN')} 周</span>
          </div>
        </div>
      </div>

      {/* 进度条 + 控件 */}
      <div className="pointer-events-auto absolute inset-x-0 bottom-[calc(9vh+16px)] flex items-center gap-5 px-6 md:px-10">
        <div className="h-px flex-1 overflow-hidden bg-white/15">
          <div ref={barRef} className="h-px origin-left bg-ember-400" style={{ transform: 'scaleX(0)' }} />
        </div>
        <button
          onClick={() => setPaused((p) => !p)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white"
          aria-label={paused ? '继续' : '暂停'}
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        </button>
        <button
          onClick={finish}
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] tracking-widest text-white/55 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
          退出放映
        </button>
      </div>
    </div>
  );
}
