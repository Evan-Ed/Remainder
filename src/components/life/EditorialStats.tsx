// 章节式大数字排版:超大 serif 数值 + 细线分隔,替代传统卡片
// dark 语义:已用段(past)用白,剩余段(future)用余烬橙
'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { Heart, Wind, MoonStar, Utensils, Footprints, Eye, MessageSquare, Scissors, Droplets, CloudMoon, CalendarDays, Sun, Sparkles, Trophy, BookOpen, Sunrise, type LucideIcon } from 'lucide-react';

export interface StatItem {
  key: string;
  label: string;
  value: string;
  unit: string;
  model: string;
}

const ICONS: Record<string, LucideIcon> = {
  heart: Heart,
  breath: Wind,
  sleep: MoonStar,
  meal: Utensils,
  steps: Footprints,
  blink: Eye,
  words: MessageSquare,
  hair: Scissors,
  blood: Droplets,
  dreams: CloudMoon,
  weekend: CalendarDays,
  summer: Sun,
  moon: Sparkles,
  cup: Trophy,
  book: BookOpen,
  sunrise: Sunrise,
};

function RevealInner({ children, delay }: { children: ReactNode; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function EditorialStats({ items, tone, flat }: { items: StatItem[]; tone: 'past' | 'future'; flat?: boolean }) {
  return (
    <div className={`grid grid-cols-2 gap-x-8 ${flat ? 'gap-y-8' : 'gap-y-12'} md:grid-cols-3 lg:grid-cols-5`}>
      {items.map((item, i) => {
        const Icon = ICONS[item.key] ?? Sparkles;
        return (
          <RevealInner key={item.key} delay={i * 0.06}>
            <div className="border-t border-white/12 pt-4">
              <div className="flex items-center gap-1.5 text-white/40">
                <Icon className="h-3.5 w-3.5" />
                <span className="text-[11px] tracking-wider">{item.label}</span>
              </div>
              <div className={`mt-2 font-serif text-[34px] font-extralight leading-none tracking-tight md:text-[42px] ${tone === 'future' ? 'text-ember-400' : 'text-white'}`}>
                {item.value}
                <span className="ml-1.5 align-baseline font-sans text-xs font-normal text-white/40">{item.unit}</span>
              </div>
              <div className="mt-2.5 text-[11px] leading-snug text-white/35">≈ {item.model}</div>
            </div>
          </RevealInner>
        );
      })}
    </div>
  );
}
