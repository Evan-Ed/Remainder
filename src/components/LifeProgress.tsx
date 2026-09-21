'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LifeProgressProps {
  age: number;
  lifeExpectancy: number;
  livedDays: number;
  remainingDays: number;
  progressPercent: number;
}

/**
  * 极简震撼设计
  *
  * 黑底白字,极大数字,实时秒数倒数
  * 让人停下来凝视,感受到时间真的在减少
  */
export function LifeProgress({
  age,
  lifeExpectancy,
  livedDays,
  remainingDays,
  progressPercent,
}: LifeProgressProps) {
  // 挂载后再取时间,避免 SSR/客户端时钟不一致导致 hydration 报错
  const [now, setNow] = useState<Date | null>(null);

  // 实时秒钟倒数
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 计算已度过秒数
  const secondsLived = now ? Math.floor(now.getTime() / 1000) % 86400 : 0; // 当日秒数
  const secondsRemainingToday = 86400 - secondsLived;

  return (
    <div className="relative bg-ink-900 text-white rounded-3xl p-6 md:p-8 overflow-hidden">
      {/* 微妙的光晕背景 */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-ember-500 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-sage-500 rounded-full blur-3xl" />
      </div>

      <div className="relative space-y-5">
        {/* 顶部小字 */}
        <div className="flex items-center justify-between text-xs uppercase tracking-widest text-white/50">
          <span>life countdown</span>
          <span className="font-mono">
            {now ? now.toLocaleTimeString('zh-CN', { hour12: false }) : '--:--:--'}
          </span>
        </div>

        {/* 核心数字 - 极大震撼 */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="text-center"
        >
          <p className="text-white/40 text-xs tracking-widest uppercase mb-2">
            你还剩
          </p>
          <div className="relative">
            <motion.div
              key={remainingDays}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-[88px] md:text-[120px] leading-none font-serif font-light tracking-tight"
            >
              {remainingDays.toLocaleString()}
            </motion.div>
            <div className="absolute top-2 -right-2 md:-right-6 text-ember-400 text-sm md:text-base font-mono animate-pulse">
              -{Math.floor(secondsLived / 60)}m
            </div>
          </div>
          <p className="text-white/60 text-sm md:text-base mt-2 font-light">
            天 · 如果活到 {lifeExpectancy} 岁
          </p>
        </motion.div>

        {/* 进度条 - 更粗更震撼 */}
        <div className="space-y-2">
          <div className="relative h-1.5 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-ember-400 via-ember-500 to-ember-300 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 2, ease: 'easeOut' }}
            />
            <div
              className="absolute top-0 h-full w-1 bg-white shadow-[0_0_8px_2px_rgba(255,255,255,0.6)]"
              style={{ left: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-white/40 font-mono">
            <span>{livedDays.toLocaleString()} 已度过</span>
            <span className="text-ember-400">{progressPercent.toFixed(2)}%</span>
            <span>{(lifeExpectancy * 365).toLocaleString()} 总额</span>
          </div>
        </div>

        {/* 三段式数据 */}
        <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/10">
          <div className="text-center">
            <p className="text-white/40 text-[10px] uppercase tracking-wider">年</p>
            <p className="text-2xl md:text-3xl font-light mt-1">
              {lifeExpectancy - age}
            </p>
          </div>
          <div className="text-center border-x border-white/10">
            <p className="text-white/40 text-[10px] uppercase tracking-wider">月</p>
            <p className="text-2xl md:text-3xl font-light mt-1">
              {(lifeExpectancy - age) * 12}
            </p>
          </div>
          <div className="text-center">
            <p className="text-white/40 text-[10px] uppercase tracking-wider">今</p>
            <p className="text-2xl md:text-3xl font-light mt-1 font-mono">
              {Math.floor(secondsRemainingToday / 3600)}h
            </p>
          </div>
        </div>

        {/* 一行震撼文案 */}
        <div className="pt-4 border-t border-white/10">
          <p className="text-center text-sm md:text-base font-serif font-light italic text-white/80 leading-relaxed">
            {getShockQuote(age)}
          </p>
        </div>
      </div>
    </div>
  );
}

function getShockQuote(age: number): string {
  const quotes = [
    '如果今天是你最后一天,你会做什么?',
    '大多数人临终后悔的,不是做错了什么,而是没做什么。',
    '你想见的人不会永远等在那里。',
    '时间不是线性的,真正被记住的是那几个瞬间。',
    '你拥有的一切都借来的,包括你自己。',
    '今天可以是转折点,如果你愿意让它是。',
    '选择不做某事,本身也是一种选择,而且更难。',
    '你比自己以为的更勇敢,也更脆弱,这两者都是真的。',
  ];
  const idx = (new Date().getDate() + age) % quotes.length;
  return quotes[idx];
}