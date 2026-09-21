import { LIFE_STAGES, getStageAt } from '@/lib/life-stats';

export function LifeStagesBar({ age, lifeExpectancy }: { age: number; lifeExpectancy: number }) {
  const { current, percentInStage } = getStageAt(age);
  const span = lifeExpectancy;

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="max-w-md text-sm leading-relaxed text-white/55">
          八十五年,六个篇章。翻到第 <span className="font-serif text-lg text-white">{Math.floor(age) + 1}</span> 页。
        </p>
        <p className="text-xs text-white/45">
          当前篇章 <span className="font-serif text-base text-ember-400">「{current.label}」</span> · 走了 {percentInStage.toFixed(0)}%
        </p>
      </div>

      <div className="relative mt-8 pb-8">
        <div className="flex h-14 w-full gap-[2px] overflow-hidden rounded-lg">
          {LIFE_STAGES.filter((s) => s.from < span).map((stage) => {
            const width = ((Math.min(stage.to, span) - stage.from) / span) * 100;
            const pastPct = Math.max(0, Math.min(100, ((age - stage.from) / (stage.to - stage.from)) * 100));
            const isCurrent = stage.key === current.key;
            return (
              <div
                key={stage.key}
                className={`relative h-full overflow-hidden bg-white/[0.06] ${isCurrent ? 'z-10 ring-2 ring-ember-500 ring-inset' : ''}`}
                style={{ width: `${width}%` }}
                title={`${stage.label} ${stage.from}–${stage.to}岁 · ${stage.desc}`}
              >
                <div className="absolute inset-y-0 left-0 bg-white/70" style={{ width: `${pastPct}%` }} />
                <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white mix-blend-difference">
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
        <div className="absolute inset-x-0 bottom-0 text-[10px] text-white/30">
          {[0, 20, 40, 60, 80].map((tick) => (
            <span key={tick} className="absolute" style={{ left: `${(tick / span) * 100}%` }}>
              {tick}岁
            </span>
          ))}
          <span className="absolute right-0">{span}岁</span>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-8 gap-y-2 text-xs sm:grid-cols-3">
        {LIFE_STAGES.map((stage) => (
          <div key={stage.key} className="flex items-baseline gap-2">
            <span className={stage.key === current.key ? 'font-medium text-ember-400' : 'text-white/70'}>
              {stage.label}
            </span>
            <span className="text-white/35">{stage.from}–{stage.to}岁</span>
            <span className="hidden text-white/25 md:inline">{stage.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
