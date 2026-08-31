'use client';

import { useState, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Check } from 'lucide-react';
import { dailyCheckIn } from '@/lib/streak';

interface StreakCardProps {
  currentStreak: number;
  longestStreak: number;
  totalCheckIns: number;
  todayCheckedIn: boolean;
}

const MOODS = [
  { value: 'good', emoji: '😊', label: '还不错' },
  { value: 'neutral', emoji: '😐', label: '平淡' },
  { value: 'grateful', emoji: '🙏', label: '感恩' },
  { value: 'regretful', emoji: '😔', label: '后悔' },
  { value: 'bad', emoji: '😣', label: '很丧' },
];

export function StreakCard({
  currentStreak,
  longestStreak,
  totalCheckIns,
  todayCheckedIn,
}: StreakCardProps) {
  const [isPending, startTransition] = useTransition();
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleCheckIn = () => {
    if (todayCheckedIn) return;
    setShowMoodPicker(true);
  };

  const handleConfirm = (mood: string) => {
    setSelectedMood(mood);
    startTransition(async () => {
      const result = await dailyCheckIn({ mood });
      setMessage(result.message);
      setShowMoodPicker(false);
      setTimeout(() => setMessage(null), 4000);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-gradient-to-br from-ember-500 to-ember-700 text-white rounded-3xl p-5 md:p-6 overflow-hidden"
    >
      {/* 火焰光效 */}
      <div className="absolute -top-10 -right-10 opacity-30">
        <Flame className="w-40 h-40 text-white" />
      </div>

      <div className="relative space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-xs uppercase tracking-widest">连续打卡</p>
            <div className="flex items-baseline gap-2 mt-1">
              <motion.span
                key={currentStreak}
                initial={{ scale: 1.3 }}
                animate={{ scale: 1 }}
                className="text-5xl md:text-6xl font-light font-serif"
              >
                {currentStreak}
              </motion.span>
              <span className="text-white/80">天</span>
            </div>
          </div>
          <div className="text-right text-xs text-white/70 space-y-1">
            <p>最长 <span className="text-white font-medium">{longestStreak}</span> 天</p>
            <p>累计 <span className="text-white font-medium">{totalCheckIns}</span> 天</p>
          </div>
        </div>

        {/* 打卡按钮或状态 */}
        {todayCheckedIn ? (
          <div className="flex items-center gap-2 py-2">
            <Check className="w-5 h-5 text-white" />
            <span className="text-sm">今日已打卡 · 明天见</span>
          </div>
        ) : (
          <button
            onClick={handleCheckIn}
            disabled={isPending}
            className="w-full bg-white text-ember-700 font-medium py-3 rounded-2xl hover:bg-ember-50 active:scale-95 transition-all disabled:opacity-50"
          >
            {isPending ? '打卡中...' : '今日打卡'}
          </button>
        )}

        {/* 心情选择 */}
        <AnimatePresence>
          {showMoodPicker && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <p className="text-xs text-white/80 mb-2 pt-2">今天感觉如何?</p>
              <div className="flex gap-2 justify-between">
                {MOODS.map((m) => (
                  <button
                    key={m.value}
                    onClick={() => handleConfirm(m.value)}
                    className="flex-1 bg-white/10 hover:bg-white/20 rounded-xl py-2 transition-all"
                  >
                    <div className="text-2xl">{m.emoji}</div>
                    <div className="text-[10px] mt-0.5">{m.label}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 打卡后消息 */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm text-white italic font-serif pt-2 border-t border-white/20"
            >
              {message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}