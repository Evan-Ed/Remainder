import prisma from '@/lib/prisma';
import { getLifeOverview } from '@/lib/queries';
import {
  CHAPTER_NUMS,
  computeBodyStats,
  computeRemainingStats,
  computeLovedOneStats,
  computeKeyDates,
  starSignOf,
  zodiacOf,
  totalWeeks,
  livedWeeks,
  WEEKS_PER_YEAR,
} from '@/lib/life-stats';
import { LifeCubeSection } from '@/components/life/LifeCubeSection';
import { ProfileCard } from '@/components/life/ProfileCard';
import { EditorialStats } from '@/components/life/EditorialStats';
import { TimeAllocationBar } from '@/components/life/TimeAllocationBar';
import { LifeStagesBar } from '@/components/life/LifeStagesBar';
import { LovedOnesPanel } from '@/components/life/LovedOnesPanel';
import { RegretList } from '@/components/life/RegretList';
import { MoodCalendar } from '@/components/life/MoodCalendar';
import { Reveal } from '@/components/life/Reveal';
import type { ReactNode } from 'react';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: '生命全景 - 余生账本',
  description: '把一生渲染出来:生命之塔、身体账本、剩余清单、时间分配与亲友剩余见面次数。',
};

function Chapter({ num, title, sub, flat, wide, children }: {
  num: number;
  title: string;
  sub?: string;
  flat?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      data-shot={num + 1}
      className={`pointer-events-none relative ${flat ? 'py-14' : 'flex min-h-screen items-center py-28'}`}
    >
      <div className={`mx-auto w-full ${wide ? 'max-w-6xl' : 'max-w-5xl'} px-5 md:px-10`}>
        <Reveal>
          <div className="mb-10 flex items-end gap-5 md:gap-7">
            <span className="writing-vertical shrink-0 border-l border-ember-500/60 pl-2.5 text-[11px] tracking-[0.45em] text-ember-300/70">
              第{CHAPTER_NUMS[num]}章
            </span>
            <div>
              <h2 className="font-serif text-3xl font-extralight leading-tight text-white md:text-5xl">{title}</h2>
              {sub && <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/45">{sub}</p>}
            </div>
          </div>
        </Reveal>
        <div className="pointer-events-auto">{children}</div>
      </div>
    </section>
  );
}

export default async function LifePage({ searchParams }: { searchParams?: { flat?: string } }) {
  const flat = searchParams?.flat === '1';
  const overview = await getLifeOverview();
  const { user, age, livedDays, remainingDays, progressPercent, lovedOnes, actions } = overview;

  const lifeExpectancy = user.lifeExpectancy;
  const birthday = user.birthday;
  const checkIns = await prisma.checkIn.findMany({
    where: { userId: user.id, date: { gte: new Date(Date.now() - 50 * 86400000) } },
    orderBy: { date: 'asc' },
  });

  const cubeWeeks = { lived: livedWeeks(livedDays, lifeExpectancy), total: totalWeeks(lifeExpectancy) };
  const bodyStats = computeBodyStats(livedDays);
  const remainingStats = computeRemainingStats(remainingDays);
  const lovedOneStats = computeLovedOneStats(
    lovedOnes.map((lo) => ({
      id: lo.id,
      name: lo.name,
      relation: lo.relation,
      birthday: lo.birthday,
      lifeExpectancy: lo.lifeExpectancy,
      meetFrequency: lo.meetFrequency,
      healthStatus: lo.healthStatus,
      city: lo.city,
      notes: lo.notes,
    })),
    Math.max(0, lifeExpectancy - age)
  );

  let details: Record<string, unknown> | null = null;
  try {
    details = user.details ? JSON.parse(user.details) : null;
  } catch {
    details = null;
  }
  let values: string[] = [];
  try {
    values = user.values ? JSON.parse(user.values) : [];
  } catch {
    values = [];
  }

  return (
    <>
      <LifeCubeSection
        name={user.name}
        birthday={birthday.toISOString()}
        livedWeeks={cubeWeeks.lived}
        totalWeeks={cubeWeeks.total}
        remainingDays={remainingDays}
        progressPercent={progressPercent}
        lifeExpectancy={lifeExpectancy}
        checkIns={checkIns.map((c) => ({ date: c.date.toISOString(), mood: c.mood, note: c.note }))}
      />

      {/* 首屏留给 3D 塔 */}
      <div className={flat ? 'h-4' : 'h-screen'} />

      <main data-life-main className="relative z-10">
        {/* 可读性渐变:越深入章节,背景越暗。
            底部那档不能压到全黑 —— 留一点透光,塔身上烧着的那一段才能当背景亮出来。 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,transparent_0%,rgba(13,10,6,0.42)_9vh,rgba(13,10,6,0.76)_22vh,rgba(13,10,6,0.76)_100%)]"
        />

        <Chapter num={0} title="你是谁" sub="这座塔属于下面这个人。塔的每一格,是他活过或将要活的一周。" flat={flat}>
          <ProfileCard
            name={user.name}
            gender={user.gender}
            city={user.city}
            occupation={user.occupation}
            lifeStage={user.lifeStage}
            lifeExpectancy={lifeExpectancy}
            birthday={birthday.toISOString()}
            values={values}
            details={details}
            starSign={starSignOf(birthday)}
            zodiacAnimal={zodiacOf(birthday)}
            keyDates={computeKeyDates(birthday, lifeExpectancy)}
          />
        </Chapter>

        <Chapter
          num={1}
          title="这具身体,已经陪你走过"
          sub={`从 ${birthday.getFullYear()} 年到今天,${livedDays.toLocaleString('zh-CN')} 天。它一直在替你工作,从未请假。`}
          flat={flat}
        >
          <EditorialStats items={bodyStats} tone="past" flat={flat} />
        </Chapter>

        <Chapter
          num={2}
          title={`如果活到 ${lifeExpectancy} 岁,你还拥有`}
          sub={`剩余 ${remainingDays.toLocaleString('zh-CN')} 天 · 每一项都经不起挥霍。`}
          flat={flat}
        >
          <EditorialStats items={remainingStats} tone="future" flat={flat} />
        </Chapter>

        <Chapter num={3} title="一生的时间,都去哪了" sub="睡眠、工作、屏幕……把 85 年摊开,自由所剩无几。" flat={flat} wide>
          <TimeAllocationBar lifeExpectancy={lifeExpectancy} />
        </Chapter>

        <Chapter num={4} title="人生的六个篇章" sub="你现在翻到哪里了?" flat={flat}>
          <LifeStagesBar age={age} lifeExpectancy={lifeExpectancy} />
        </Chapter>

        <Chapter
          num={5}
          title="他们还能陪你多久"
          sub="按现在的见面频率,把双方剩余的岁月折算成次数。数字会比感觉诚实。"
          flat={flat}
          wide
        >
          <LovedOnesPanel lovedOnes={lovedOneStats} />
        </Chapter>

        <Chapter num={6} title="还来得及的事" sub="有些事不做,以后就没机会了。" flat={flat}>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <RegretList actions={actions} />
            <MoodCalendar checkIns={checkIns.map((c) => ({ date: c.date.toISOString(), mood: c.mood, note: c.note }))} />
          </div>
        </Chapter>

        <footer className="relative pb-32 pt-6 text-center">
          <p className="text-[11px] leading-relaxed text-white/30">
            身体与剩余数据均为基于公开生理常数的估算模型,用于唤起对时间的感知,不构成医学建议
            <br />
            人生共 {(lifeExpectancy * WEEKS_PER_YEAR).toLocaleString('zh-CN')} 周 · 余生账本
          </p>
        </footer>
      </main>
    </>
  );
}
