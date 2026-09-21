// 「你的一生」自动放映的剧本
// 时间轴按实际年龄生成:走到哪个人生阶段就点亮到哪一段,没到的阶段由"时间流动波"代为预告

import { LIFE_STAGES, WEEKS_PER_YEAR } from '@/lib/life-stats';

/** 跨 Canvas / DOM 共享的放映状态。active 期间的 t 由 overlay 的 rAF 推进。 */
export interface PlaybackState {
  active: boolean;
  t: number;
}

export interface PlaybackBeat {
  /** 这一格在第几秒开始 */
  at: number;
  /** 镜头分镜(0=全景 1..7 对应七个章节构图) */
  shot: number;
  /** 该时刻已点亮到第几周 */
  reveal: number;
  title: string;
  sub: string;
  /** 揭示前沿的柔光长度(周),0 = 不显示 */
  lead?: number;
  /** 未来波强度 0..1 */
  wave?: number;
}

export interface PlaybackTimeline {
  duration: number;
  beats: PlaybackBeat[];
}

/** 各人生阶段配哪个分镜 —— 让运镜跟着叙事走 */
const STAGE_SHOT: Record<string, number> = {
  childhood: 2,
  school: 5,
  explore: 1,
  midfield: 4,
  mastery: 4,
  legacy: 7,
};

const STAGE_DURATION = 4.6;

export function buildPlaybackTimeline(opts: {
  livedWeeks: number;
  lifeExpectancy: number;
  birthdayISO: string;
}): PlaybackTimeline {
  const { livedWeeks, lifeExpectancy, birthdayISO } = opts;
  const birth = new Date(birthdayISO);
  const pad = (n: number) => String(n).padStart(2, '0');
  const birthLabel = `${birth.getFullYear()}.${pad(birth.getMonth() + 1)}.${pad(birth.getDate())}`;
  const totalWeeks = lifeExpectancy * WEEKS_PER_YEAR;

  const beats: PlaybackBeat[] = [];

  // 起手:全塔熄灭,只有第一格亮
  beats.push({ at: 0.6, shot: 3, reveal: 0, title: birthLabel, sub: '这座塔亮了第一格', lead: 16 });

  // 已经抵达的人生阶段,逐段点亮
  const reached = LIFE_STAGES.filter((s) => s.from * WEEKS_PER_YEAR < livedWeeks);
  let t = 5.0;
  reached.forEach((stage, i) => {
    const reveal = Math.min(livedWeeks, stage.to * WEEKS_PER_YEAR);
    beats.push({
      at: t,
      shot: STAGE_SHOT[stage.key] ?? 2,
      reveal,
      lead: 22,
      title: stage.label,
      sub: `${stage.from}–${stage.to} 岁 · ${stage.desc}${i === reached.length - 1 ? ' · 走到今天' : ''}`,
    });
    t += STAGE_DURATION;
  });

  // 现在
  beats.push({
    at: t + 0.8,
    shot: 6,
    reveal: livedWeeks,
    title: '现在',
    sub: `第 ${livedWeeks.toLocaleString('zh-CN')} 周 · 你在这里`,
  });

  // 未来:一道波扫过还没写的人生
  beats.push({
    at: t + 7.2,
    shot: 3,
    reveal: livedWeeks,
    wave: 1,
    title: '未来',
    sub: `剩下 ${(totalWeeks - livedWeeks).toLocaleString('zh-CN')} 周,还没写`,
  });

  // 收尾:拉回全景
  beats.push({
    at: t + 14.4,
    shot: 0,
    reveal: livedWeeks,
    title: `一生 = ${totalWeeks.toLocaleString('zh-CN')} 周`,
    sub: '已点亮的部分,只有一次',
  });
  beats.push({ at: t + 20.4, shot: 0, reveal: livedWeeks, title: '', sub: '' });

  return { duration: t + 24.4, beats };
}

/** 在时间轴上求值 —— shot / reveal / lead / wave 都按前后两格线性插值 */
export function samplePlayback(timeline: PlaybackTimeline, t: number) {
  const { beats } = timeline;
  let i = 0;
  for (let k = 0; k < beats.length; k++) {
    if (t >= beats[k].at) i = k;
  }
  const a = beats[i];
  const b = beats[i + 1];
  if (!b) return { ...a, beat: a, index: i };

  // 镜头用缓动切换,参数直接线性
  const span = Math.max(0.001, b.at - a.at);
  const raw = Math.min(1, Math.max(0, (t - a.at) / span));
  const eased = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
  const lerp = (x: number, y: number, k: number) => x + (y - x) * k;

  return {
    shot: lerp(a.shot, b.shot, eased),
    reveal: lerp(a.reveal, b.reveal, raw),
    lead: lerp(a.lead ?? 0, b.lead ?? 0, raw),
    wave: lerp(a.wave ?? 0, b.wave ?? 0, raw),
    title: a.title,
    sub: a.sub,
    beat: a,
    index: i,
  };
}
