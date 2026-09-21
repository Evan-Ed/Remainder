'use client';

// 生命之塔 —— 全屏 3D 展馆舞台
// 场景内容:塔体(自定义着色器)、展馆环境、时间流动、分镜镜头
// DOM 层:悬停提示与该周的故事卡(portal 到 body,避免被章节内容压住)

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { MOOD_LABELS, weekInfo } from '@/lib/life-stats';
import { Tower } from './canvas/Tower';
import { TowerEnvironment } from './canvas/Environment';
import { TimeFlow } from './canvas/TimeFlow';
import { CameraRig, SHOTS, type OrbitState } from './canvas/CameraRig';
import { createTowerUniforms } from './canvas/shaders';
import type { PlaybackState, PlaybackTimeline } from './canvas/playback';

interface LifeCubeProps {
  birthday: string;
  livedWeeks: number;
  totalWeeks: number;
  checkIns?: Array<{ date: string; mood?: string | null; note?: string | null }>;
  playback: MutableRefObject<PlaybackState>;
  timeline: PlaybackTimeline;
  onShotChange?: (shot: number) => void;
}

function formatWeekDate(d: Date) {
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

// 首屏相机初始位姿 = 分镜 0,避免第一帧跳动
const INITIAL_CAMERA_POS: [number, number, number] = SHOTS[0].pos;

export default function LifeCube({
  birthday,
  livedWeeks,
  totalWeeks,
  checkIns = [],
  playback,
  timeline,
  onShotChange,
}: LifeCubeProps) {
  const uniforms = useMemo(() => createTowerUniforms(), []);
  useEffect(() => {
    uniforms.uNowWeek.value = livedWeeks;
  }, [uniforms, livedWeeks]);

  // 拖拽绕塔(带惯性);放映时禁用,免得和运镜打架
  const dragging = useRef(false);
  const orbit = useRef<OrbitState>({ azimuth: 0, vel: 0 });
  const lastX = useRef(0);

  const [hover, setHover] = useState<{ index: number; x: number; y: number } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const onHover = useCallback((info: { index: number; x: number; y: number } | null) => {
    if (!dragging.current) setHover(info);
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - lastX.current;
      lastX.current = e.clientX;
      orbit.current.azimuth += dx * 0.006;
      orbit.current.vel = dx * 0.006;
    };
    const onUp = () => {
      dragging.current = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const birth = useMemo(() => new Date(birthday), [birthday]);

  const hoverInfo = useMemo(() => {
    if (!hover) return null;
    const { start, end, age } = weekInfo(birth, hover.index);
    return {
      week: hover.index + 1,
      age,
      range: `${formatWeekDate(start)} – ${formatWeekDate(end)}`,
      lived: hover.index < livedWeeks,
    };
  }, [hover, birth, livedWeeks]);

  const story = useMemo(() => {
    if (selected === null) return null;
    const { start, end, age } = weekInfo(birth, selected);
    const startKey = start.toISOString().slice(0, 10);
    const endKey = end.toISOString().slice(0, 10);
    const checkIn = checkIns.find((c) => {
      const d = c.date.slice(0, 10);
      return d >= startKey && d <= endKey;
    });
    return {
      week: selected + 1,
      age,
      range: `${formatWeekDate(start)} – ${formatWeekDate(end)}`,
      lived: selected < livedWeeks,
      mood: checkIn?.mood ?? null,
      note: checkIn?.note ?? null,
    };
  }, [selected, birth, livedWeeks, checkIns]);

  return (
    <div
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
      onPointerLeave={() => setHover(null)}
      onPointerDown={(e) => {
        if (playback.current.active) return;
        dragging.current = true;
        lastX.current = e.clientX;
        orbit.current.vel = 0;
      }}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: INITIAL_CAMERA_POS, fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => setSelected(null)}
      >
        {/* 雾色跟页面底色 ink-900 对齐,地板远处才会化进背景,不留一条地平线 */}
        <fog attach="fog" args={['#221e15', 150, 420]} />
        <Stars radius={300} depth={90} count={2800} factor={4} saturation={0} fade speed={0.5} />

        <Tower totalWeeks={totalWeeks} uniforms={uniforms} onHover={onHover} onSelect={(i) => setSelected((prev) => (prev === i ? null : i))} />
        <TowerEnvironment revealWeek={uniforms.uNowWeek} totalWeeks={totalWeeks} />
        <TimeFlow livedWeeks={livedWeeks} totalWeeks={totalWeeks} uniforms={uniforms} playback={playback} timeline={timeline} />

        <CameraRig
          livedWeeks={livedWeeks}
          totalWeeks={totalWeeks}
          orbit={orbit}
          playback={playback}
          timeline={timeline}
          onShotChange={onShotChange}
        />

        <EffectComposer>
          <Bloom intensity={1.35} luminanceThreshold={0.2} luminanceSmoothing={0.24} mipmapBlur radius={0.78} />
          <Vignette eskil={false} offset={0.2} darkness={0.64} />
        </EffectComposer>
      </Canvas>

      {hoverInfo && hover && createPortal(
        <div
          className="pointer-events-none fixed z-[60] -translate-x-1/2 -translate-y-[calc(100%+14px)] whitespace-nowrap rounded-xl bg-[#0f0c07]/95 px-3.5 py-2.5 text-xs text-white shadow-2xl ring-1 ring-white/15 backdrop-blur"
          style={{ left: hover.x, top: hover.y }}
        >
          <div className="font-serif text-sm">
            第 <span className="text-ember-400">{hoverInfo.week.toLocaleString('zh-CN')}</span> 周
            <span className="ml-2 text-white/60">{hoverInfo.age} 岁 · 塔上第 {hoverInfo.age + 1} 层</span>
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-white/70">{hoverInfo.range}</div>
          <div className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] ${hoverInfo.lived ? 'bg-ember-500/25 text-ember-300' : 'bg-white/10 text-white/50'}`}>
            {hoverInfo.lived ? '已点亮 · 点击看这一周' : '未来'}
          </div>
        </div>,
        document.body
      )}

      {story && createPortal(
        <motion.div
          key={story.week}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto fixed bottom-24 right-6 z-[60] w-72 rounded-2xl bg-[#0f0c07]/92 p-5 text-white shadow-2xl ring-1 ring-white/15 backdrop-blur-md md:bottom-28 md:right-10"
        >
          <button
            onClick={() => setSelected(null)}
            aria-label="关闭"
            className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white"
          >
            ✕
          </button>
          <div className="text-[10px] uppercase tracking-[0.3em] text-ember-400">week {story.week.toLocaleString('zh-CN')}</div>
          <div className="mt-1.5 font-serif text-2xl font-extralight">
            第 {story.week.toLocaleString('zh-CN')} 周
            <span className="ml-2 text-sm text-white/50">{story.age} 岁</span>
          </div>
          <div className="mt-1 font-mono text-[11px] text-white/60">{story.range}</div>
          <div className="mt-3 border-t border-white/10 pt-3 text-xs leading-relaxed">
            {story.note ? (
              <>
                <span className={`mb-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] ${story.mood && ['good', 'grateful'].includes(story.mood) ? 'bg-ember-500/25 text-ember-300' : 'bg-white/10 text-white/60'}`}>
                  {story.mood ? MOOD_LABELS[story.mood] ?? story.mood : '有记录'}
                </span>
                <p className="text-white/75">{story.note}</p>
              </>
            ) : story.lived ? (
              <p className="text-white/45">这一周,没有留下任何记录。它确实过去了。</p>
            ) : (
              <p className="text-white/45">这一周,还没有被写下。</p>
            )}
          </div>
        </motion.div>,
        document.body
      )}
    </div>
  );
}
