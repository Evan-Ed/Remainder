// 档案章:编辑排版,无卡片——巨大名字 + 竖排籍贯 + 词条列表 + 关键日期
import { Quote } from 'lucide-react';

interface ProfileCardProps {
  name: string;
  gender?: string | null;
  city?: string | null;
  occupation?: string | null;
  lifeStage?: string | null;
  lifeExpectancy: number;
  birthday: string; // ISO
  values: string[];
  details: Record<string, unknown> | null;
  starSign: string;
  zodiacAnimal: string;
  keyDates: {
    estimatedEndDate: Date;
    retireDate: Date;
    daysToRetire: number;
  };
}

function fmtDate(d: Date) {
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

export function ProfileCard({ name, gender, city, occupation, lifeStage, lifeExpectancy, birthday, values, details, starSign, zodiacAnimal, keyDates }: ProfileCardProps) {
  const str = (k: string) => (details && typeof details[k] === 'string' ? (details[k] as string) : undefined);
  const hobbies = details && Array.isArray(details.hobbies) ? (details.hobbies as string[]) : [];
  const heightCm = details && typeof details.heightCm === 'number' ? details.heightCm : undefined;
  const weightKg = details && typeof details.weightKg === 'number' ? details.weightKg : undefined;
  const hometown = str('hometown');

  const facts: Array<{ label: string; value?: string | null }> = [
    { label: '职业', value: occupation },
    { label: '学历', value: str('education') },
    { label: '身高体重', value: heightCm && weightKg ? `${heightCm}cm · ${weightKg}kg` : undefined },
    { label: '血型', value: str('bloodType') ? `${str('bloodType')} 型` : undefined },
    { label: 'MBTI', value: str('mbti') },
    { label: '婚姻', value: str('maritalStatus') },
  ].filter((f) => f.value) as Array<{ label: string; value: string }>;

  return (
    <div className="grid grid-cols-[auto_1fr] gap-6 md:gap-12">
      {/* 竖排名字 + 籍贯 */}
      <div className="flex items-start gap-4 md:gap-6">
        <h2 className="writing-vertical font-serif text-6xl font-extralight leading-none text-white md:text-8xl">{name}</h2>
        {hometown && (
          <span className="writing-vertical mt-2 border-l border-ember-500/60 pl-3 text-sm tracking-[0.3em] text-ember-300/80">
            {hometown} · 现{city}
          </span>
        )}
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/70">{starSign}</span>
          <span className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/70">属{zodiacAnimal}</span>
          {lifeStage && <span className="rounded-full border border-ember-500/40 px-3 py-1 text-xs text-ember-300">{lifeStage}</span>}
          {gender === 'male' && <span className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/70">男</span>}
          {hobbies.map((h) => (
            <span key={h} className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/50">{h}</span>
          ))}
        </div>

        {str('motto') && (
          <p className="mt-4 flex items-center gap-2 text-sm italic text-white/50">
            <Quote className="h-3.5 w-3.5 shrink-0 text-ember-400" />
            {str('motto')}
          </p>
        )}

        <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3">
          {facts.map(({ label, value }) => (
            <div key={label} className="border-t border-white/12 pt-2.5">
              <dt className="text-[11px] text-white/35">{label}</dt>
              <dd className="mt-1 truncate text-sm font-medium text-white/85">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-white/12 pt-5 sm:grid-cols-4">
          <div>
            <div className="text-[11px] text-white/35">出生</div>
            <div className="mt-1 font-serif text-lg font-light text-white">{fmtDate(new Date(birthday))}</div>
          </div>
          <div>
            <div className="text-[11px] text-white/35">按预期 {lifeExpectancy} 岁</div>
            <div className="mt-1 font-serif text-lg font-light text-white">终点 ≈ {fmtDate(keyDates.estimatedEndDate)}</div>
          </div>
          <div>
            <div className="text-[11px] text-white/35">退休(60岁)</div>
            <div className="mt-1 font-serif text-lg font-light text-white">{fmtDate(keyDates.retireDate)}</div>
          </div>
          <div>
            <div className="text-[11px] text-white/35">距退休还有</div>
            <div className="mt-1 font-serif text-lg font-light text-ember-400">{keyDates.daysToRetire.toLocaleString('zh-CN')} 天</div>
          </div>
        </div>
      </div>
    </div>
  );
}
