import Link from 'next/link';
import { ArrowRight, Compass, MessageCircle } from 'lucide-react';
import { getLifeOverview } from '@/lib/queries';
import { LifeProgress } from '@/components/LifeProgress';
import { StreakCard } from '@/components/StreakCard';
import { RegretPanel } from '@/components/RegretPanel';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const overview = await getLifeOverview();
  const { user, age, livedDays, remainingDays, progressPercent, actions, streak } = overview;

  return (
    <main className="py-4 space-y-5">
      {/* 顶部问候 - 极简 */}
      <header className="px-1">
        <p className="text-xs text-ink-500 tracking-widest uppercase">
          {new Date().toLocaleDateString('zh-CN', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="text-2xl font-serif font-light text-ink-900 mt-1">
          {user.name}
        </h1>
      </header>

      {/* 死亡倒计时 - 核心震撼入口 */}
      <LifeProgress
        age={age}
        lifeExpectancy={user.lifeExpectancy}
        livedDays={livedDays}
        remainingDays={remainingDays}
        progressPercent={progressPercent}
      />

      {/* 生命全景入口 */}
      <Link
        href="/life"
        className="group flex items-center justify-between rounded-2xl border border-ember-200/60 bg-gradient-to-r from-ember-50/80 to-white px-4 py-3 transition-all hover:border-ember-300 hover:shadow-md"
      >
        <span className="flex items-center gap-2.5">
          <Compass className="h-4.5 w-4.5 text-ember-500" />
          <span className="text-sm font-medium text-ink-900">生命全景</span>
          <span className="text-xs text-ink-500">3D 的一生 · 身体账本 · 剩余清单</span>
        </span>
        <ArrowRight className="h-4 w-4 text-ink-300 transition-all group-hover:translate-x-1 group-hover:text-ember-500" />
      </Link>

      {/* 连续打卡 - 黏性核心 */}
      <StreakCard
        currentStreak={streak.current}
        longestStreak={streak.longest}
        totalCheckIns={streak.total}
        todayCheckedIn={streak.todayCheckedIn}
      />

      {/* 后悔清单 - 情感冲击 */}
      <RegretPanel actions={actions} />

      {/* 与agent对话 - 入口 */}
      <Link
        href="/chat"
        className="card-elevated p-5 flex items-center gap-4 hover:shadow-lg transition-all bg-gradient-to-br from-sage-50/50 to-white border-sage-200/50 group"
      >
        <div className="w-12 h-12 rounded-full bg-sage-100 flex items-center justify-center group-hover:scale-110 transition-transform">
          <MessageCircle className="w-6 h-6 text-sage-600" />
        </div>
        <div className="flex-1">
          <p className="text-section text-ink-900">和我聊聊</p>
          <p className="text-sm text-ink-600">记录 · 决策 · 反思 · 提问</p>
        </div>
        <ArrowRight className="w-5 h-5 text-ink-400 group-hover:text-sage-600 group-hover:translate-x-1 transition-all" />
      </Link>

      <div className="h-4" />
    </main>
  );
}