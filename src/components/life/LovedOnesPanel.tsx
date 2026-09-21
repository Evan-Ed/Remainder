// 亲友:编辑排版行,不再是卡片——名字居左,剩余见面次数居右,细线分隔
import { MapPin } from 'lucide-react';
import { MEET_FREQUENCY_LABELS, type LovedOneLifeStats } from '@/lib/life-stats';

const HEALTH_TAGS: Record<string, { label: string; cls: string }> = {
  good: { label: '健康', cls: 'border-sage-500/40 text-sage-300' },
  fair: { label: '需要留意', cls: 'border-ember-500/40 text-ember-300' },
  poor: { label: '较弱', cls: 'border-red-500/40 text-red-300' },
};

export function LovedOnesPanel({ lovedOnes }: { lovedOnes: LovedOneLifeStats[] }) {
  return (
    <div>
      <div className="border-t border-white/12">
        {lovedOnes.map((lo) => {
          const health = lo.healthStatus ? HEALTH_TAGS[lo.healthStatus] : undefined;
          return (
            <div key={lo.id} className="grid grid-cols-[1fr_auto] items-start gap-x-6 border-b border-white/12 py-6 md:grid-cols-[minmax(0,1fr)_auto_minmax(140px,auto)] md:py-7">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-serif text-xl font-light text-white md:text-2xl">{lo.name}</span>
                  <span className="text-xs text-white/40">{lo.relation}</span>
                  {health && <span className={`rounded-full border px-2 py-0.5 text-[10px] ${health.cls}`}>{health.label}</span>}
                </div>
                <div className="mt-1.5 flex items-center gap-4 text-xs text-white/40">
                  <span>{lo.age} 岁 / 预期 {lo.lifeExpectancy} 岁</span>
                  {lo.city && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {lo.city}
                    </span>
                  )}
                  <span>按{MEET_FREQUENCY_LABELS[lo.meetFrequency] ?? '常联系'}</span>
                </div>
                {lo.notes && <p className="mt-2.5 max-w-lg text-xs italic leading-relaxed text-white/45">{lo.notes}</p>}
              </div>

              <div className="hidden items-end gap-3 md:flex">
                <div className="w-36">
                  <div className="h-px w-full bg-white/15">
                    <div className="h-px bg-ember-500" style={{ width: `${lo.theirProgressPercent}%` }} />
                  </div>
                  <div className="mt-2 text-right text-[10px] text-white/35">人生进度 {lo.theirProgressPercent.toFixed(0)}%</div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-[10px] tracking-wider text-white/35">还能见</div>
                <div className="font-serif text-3xl font-extralight leading-none text-ember-400 md:text-4xl">
                  ~{lo.remainingMeetings.toLocaleString('zh-CN')}
                  <span className="ml-1.5 font-sans text-xs font-normal text-white/40">次</span>
                </div>
                <div className="mt-1.5 text-[10px] text-white/35">共度 ≈ {lo.remainingYears.toFixed(1)} 年</div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-[11px] text-white/30">
        次数按当前见面频率 × 双方剩余寿命估算——一次拜访、一顿饭,都算。
      </p>
    </div>
  );
}
