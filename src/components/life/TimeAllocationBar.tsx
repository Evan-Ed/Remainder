// 一生时间分配:单条堆叠条 + 图例(直接标注补偿对比度)
// 色板已通过 dataviz validate_palette.js(light #f8f7f4 与 dark 表面各验过一次)

import { computeAllocation } from '@/lib/life-stats';

const COLORS: Record<string, string> = {
  sleep: '#5B70C4',
  work: '#B5473B',
  school: '#B8891F',
  screen: '#9C4F87',
  eat: '#3E8E5C',
  commute: '#1789C9',
  chores: '#8C9A3E',
  sick: '#7D6BC9',
  free: '#E85D15',
};

export function TimeAllocationBar({ lifeExpectancy }: { lifeExpectancy: number }) {
  const { items, freeYears } = computeAllocation(lifeExpectancy);
  const total = lifeExpectancy;
  const segments = [...items, { key: 'free', label: '完全自由', years: freeYears, desc: '真正属于自己的时间' }];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-md text-sm leading-relaxed text-white/55">
          按公开统计模型,一个 {total} 年的人生大致是这样花掉的——
        </p>
        <div className="text-right">
          <div className="text-[11px] tracking-wider text-white/40">完全属于自己的,大约只剩</div>
          <div className="font-serif text-5xl font-extralight text-ember-400 md:text-6xl">{freeYears.toFixed(1)}<span className="ml-2 text-xl text-white/50">年</span></div>
        </div>
      </div>

      <div className="mt-8 flex h-16 w-full gap-[2px] overflow-hidden rounded-lg md:h-20">
        {segments.map((seg) => {
          const pct = (seg.years / total) * 100;
          return (
            <div
              key={seg.key}
              className="relative h-full transition-all hover:brightness-125"
              style={{ width: `${pct}%`, backgroundColor: COLORS[seg.key] }}
              title={`${seg.label} ≈ ${seg.years.toFixed(1)} 年`}
            >
              {pct >= 9 && (
                <span className="absolute inset-0 flex items-center justify-center whitespace-nowrap text-[11px] font-medium text-white drop-shadow md:text-xs">
                  {seg.label} {seg.years.toFixed(1)}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-2.5 md:grid-cols-3">
        {segments.map((seg) => (
          <div key={seg.key} className="flex items-center gap-2.5 text-xs">
            <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: COLORS[seg.key] }} />
            <span className="font-medium text-white/85">{seg.label}</span>
            <span className="font-serif text-sm text-white">{seg.years.toFixed(1)} 年</span>
            <span className="hidden truncate text-white/35 lg:inline">{seg.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
