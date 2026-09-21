import { moodToLevel, MOOD_LABELS } from '@/lib/life-stats';

interface CheckInItem {
  date: string;
  mood?: string | null;
  note?: string | null;
}

// 余烬单色渐变:level 0(糟糕)浅 → 4(感恩)深
const LEVEL_COLORS = ['#3a2f21', '#7a4a26', '#b45f24', '#E85D15', '#ff8c3a'];
const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日'];

export function MoodCalendar({ checkIns, weeks = 6 }: { checkIns: CheckInItem[]; weeks?: number }) {
  const byDate = new Map(checkIns.map((c) => [c.date.slice(0, 10), c]));
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const columns: Array<Array<{ date: Date; item?: CheckInItem }>> = [];
  const start = new Date(today);
  start.setDate(start.getDate() - (weeks * 7 - 1));
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));

  for (let w = 0; w < weeks + 1; w++) {
    const col: Array<{ date: Date; item?: CheckInItem }> = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      if (date > today) continue;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      col.push({ date, item: byDate.get(key) });
    }
    columns.push(col);
  }

  const filled = columns.flat().filter((c) => c.item?.mood).length;

  return (
    <div className="pointer-events-auto rounded-2xl bg-white/[0.045] p-5 ring-1 ring-white/10 backdrop-blur-md md:p-6">
      <div className="flex items-baseline justify-between">
        <h3 className="font-serif text-lg font-light text-white">最近的心情</h3>
        <span className="text-xs text-white/40">{filled} 天有记录</span>
      </div>

      <div className="mt-5 flex gap-2">
        <div className="flex flex-col gap-[3px] pt-0.5 text-[10px] leading-none text-white/30">
          {WEEKDAY_LABELS.map((d, i) => (
            <span key={d} className="flex h-4 items-center">{i % 2 === 0 ? `周${d}` : ''}</span>
          ))}
        </div>
        <div className="flex gap-[3px]">
          {columns.map((col, ci) => (
            <div key={ci} className="flex flex-col gap-[3px]">
              {col.map(({ date, item }) => {
                const level = item ? moodToLevel(item.mood) : null;
                return (
                  <div
                    key={date.toISOString()}
                    className="h-4 w-4 rounded-[4px]"
                    style={{ backgroundColor: level === null ? 'rgba(255,255,255,0.07)' : LEVEL_COLORS[level] }}
                    title={`${date.getMonth() + 1}月${date.getDate()}日 · ${item?.mood ? (MOOD_LABELS[item.mood] ?? item.mood) : '未打卡'}${item?.note ? ` · ${item.note}` : ''}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-[11px] text-white/35">
        <span>低落</span>
        <div className="mx-3 flex flex-1 gap-[2px]">
          {LEVEL_COLORS.map((c) => (
            <span key={c} className="h-2 flex-1 rounded-[2px]" style={{ backgroundColor: c }} />
          ))}
        </div>
        <span>愉悦</span>
      </div>
    </div>
  );
}
