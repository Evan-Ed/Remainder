'use client';

// 沉浸式舞台的 DOM 层:3D 塔固定铺满视口,章节内容从上面滚过
// 常驻 HUD:左上片名、右上进度与放映入口;首屏海报字滚动离场;章节切换时背景浮出章号

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowLeft, Play } from 'lucide-react';
import { CHAPTER_NUMS } from '@/lib/life-stats';
import { buildPlaybackTimeline, type PlaybackState } from './canvas/playback';
import { PlaybackOverlay } from './PlaybackOverlay';

const LifeCube = dynamic(() => import('./LifeCube'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="grid grid-cols-[repeat(13,1fr)] gap-1.5 opacity-30" aria-hidden>
        {Array.from({ length: 65 }).map((_, i) => (
          <div key={i} className="h-4 w-4 animate-pulse-soft rounded-[3px] bg-ember-500/40" style={{ animationDelay: `${(i % 13) * 90}ms` }} />
        ))}
      </div>
    </div>
  ),
});

interface LifeCubeSectionProps {
  name: string;
  birthday: string;
  livedWeeks: number;
  totalWeeks: number;
  remainingDays: number;
  progressPercent: number;
  lifeExpectancy: number;
  checkIns?: Array<{ date: string; mood?: string | null; note?: string | null }>;
}

export function LifeCubeSection({
  name,
  birthday,
  livedWeeks,
  totalWeeks,
  remainingDays,
  progressPercent,
  lifeExpectancy,
  checkIns = [],
}: LifeCubeSectionProps) {
  const remainingWeeks = totalWeeks - livedWeeks;
  const [pastHero, setPastHero] = useState(false);
  const [shot, setShot] = useState(0);
  const [playing, setPlaying] = useState(false);

  const playback = useRef<PlaybackState>({ active: false, t: 0 });
  const savedScroll = useRef(0);

  const timeline = useMemo(
    () => buildPlaybackTimeline({ livedWeeks, lifeExpectancy, birthdayISO: birthday }),
    [livedWeeks, lifeExpectancy, birthday]
  );

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.45);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 海报数字滚动
  const weeksCount = useMotionValue(0);
  const weeksText = useTransform(weeksCount, (v) => Math.round(v).toLocaleString('zh-CN'));
  useEffect(() => {
    const controls = animate(weeksCount, totalWeeks, { duration: 2.4, delay: 1.9, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [totalWeeks, weeksCount]);

  const startPlayback = useCallback(() => {
    savedScroll.current = window.scrollY;
    window.scrollTo({ top: 0, behavior: 'auto' });
    playback.current.t = 0;
    playback.current.active = true;
    setPlaying(true);
  }, []);

  const exitPlayback = useCallback(() => {
    playback.current.active = false;
    setPlaying(false);
    window.scrollTo({ top: savedScroll.current, behavior: 'auto' });
  }, []);

  const chapterNum = shot >= 1 ? CHAPTER_NUMS[shot - 1] : null;

  return (
    <>
      <div className="fixed inset-0 z-0 overflow-hidden bg-ink-900">
        {/* 背景光晕 */}
        <div className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-ember-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-sage-500/10 blur-3xl" />

        {/* 章节切换时浮出的大字章号 */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {chapterNum && !playing && (
            <motion.span
              key={chapterNum}
              initial={{ opacity: 0, scale: 0.9, filter: 'blur(18px)' }}
              animate={{ opacity: 0.055, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
              className="select-none font-serif text-[46vh] font-extralight leading-none text-white"
            >
              {chapterNum}
            </motion.span>
          )}
        </div>

        <LifeCube
          birthday={birthday}
          livedWeeks={livedWeeks}
          totalWeeks={totalWeeks}
          checkIns={checkIns}
          playback={playback}
          timeline={timeline}
          onShotChange={setShot}
        />

        {/* 海报主字:开场浮现,滚动离场 */}
        <motion.div
          className="pointer-events-none absolute bottom-24 left-6 z-[5] max-w-2xl md:bottom-28 md:left-12"
          initial={{ opacity: 0, y: 36 }}
          animate={pastHero || playing ? { opacity: 0, y: -30 } : { opacity: 1, y: 0 }}
          transition={pastHero || playing ? { duration: 0.6, ease: 'easeOut' } : { duration: 1.6, delay: 1.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="text-[11px] uppercase tracking-[0.4em] text-ember-300/90">if you live to {lifeExpectancy}</div>
          <h2 className="mt-3 font-serif text-5xl font-extralight leading-[1.05] text-white md:text-7xl">
            一生
            <span className="mx-3 align-middle text-2xl text-white/40 md:text-3xl">=</span>
            <motion.span>{weeksText}</motion.span>
            <span className="ml-2 text-2xl md:text-4xl">周</span>
          </h2>
          <p className="mt-4 text-sm text-white/55 md:text-base">
            已点亮 <span className="font-serif text-lg text-ember-300">{livedWeeks.toLocaleString('zh-CN')}</span> 周
            <span className="mx-2 text-white/25">·</span>
            剩余 <span className="font-serif text-lg text-white">{remainingWeeks.toLocaleString('zh-CN')}</span> 周
            <span className="mx-2 text-white/25">·</span>
            拖拽绕塔 · 点任意方块,看那一周
          </p>
        </motion.div>

        {/* 常驻 HUD */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-6 p-5 md:p-7">
          <div className="flex items-start gap-3.5">
            <Link
              href="/"
              aria-label="返回首页"
              className="pointer-events-auto mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/50 backdrop-blur-sm transition-all hover:border-white/40 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
            <div>
              <div className="text-[10px] uppercase tracking-[0.35em] text-ember-400">life tower · 4,420 weeks</div>
              <h1 className="mt-1 font-serif text-lg font-light text-white md:text-xl">{name}的生命之塔</h1>
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <div className="text-right">
              <div className="font-serif text-2xl font-light text-white md:text-3xl">{progressPercent.toFixed(1)}%</div>
              <div className="mt-0.5 text-[11px] leading-tight text-white/50">
                已点亮 {livedWeeks.toLocaleString('zh-CN')} 周
                <span className="mx-1.5 text-white/25">/</span>
                剩余 {remainingWeeks.toLocaleString('zh-CN')} 周
              </div>
            </div>
            <button
              onClick={startPlayback}
              className="pointer-events-auto group flex items-center gap-2 rounded-full border border-ember-500/45 bg-ember-500/10 px-3.5 py-2 text-[11px] tracking-[0.16em] text-ember-200 backdrop-blur-sm transition-all hover:border-ember-400 hover:bg-ember-500/20 hover:text-white"
            >
              <Play className="h-3 w-3 transition-transform group-hover:scale-110" />
              播放你的一生
              <span className="text-ember-300/60">{Math.round(timeline.duration)}s</span>
            </button>
          </div>
        </div>

        {/* 底部图例(离开首屏后淡出,让位给章节内容) */}
        <div className={`pointer-events-none absolute inset-x-0 bottom-16 z-10 flex flex-wrap items-center justify-center gap-5 text-[11px] text-white/45 transition-all duration-700 md:bottom-20 ${pastHero || playing ? 'translate-y-3 opacity-0' : 'opacity-100'}`}>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-[3px] bg-gradient-to-b from-[#ff9a3d] to-[#6e2a08] shadow-[0_0_6px_#ff9a3d80]" /> 已点亮 {remainingDays > 0 ? remainingDays.toLocaleString('zh-CN') : '0'} 天
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-[3px] bg-[#fff3df] shadow-[0_0_8px_#ffe9cf]" /> 正在点亮的这周
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-[3px] bg-[#181309] ring-1 ring-white/10" /> 未来
          </span>
          <span className="hidden md:inline">·</span>
          <span className="hidden md:inline">拖拽绕塔 · 悬停看任意一周</span>
        </div>

        {/* 滚动提示 */}
        <div className={`pointer-events-none absolute inset-x-0 bottom-5 z-10 flex justify-center transition-all duration-700 ${pastHero || playing ? 'translate-y-3 opacity-0' : 'opacity-100'}`}>
          <div className="flex flex-col items-center gap-1.5 text-[10px] uppercase tracking-[0.3em] text-white/40">
            <span>向下滚动 · 参观你的一生</span>
            <span className="h-8 w-px animate-pulse bg-gradient-to-b from-ember-400 to-transparent" />
          </div>
        </div>
      </div>

      {playing && (
        <PlaybackOverlay
          playback={playback}
          timeline={timeline}
          name={name}
          totalWeeks={totalWeeks}
          duration={timeline.duration}
          onExit={exitPlayback}
        />
      )}
    </>
  );
}
