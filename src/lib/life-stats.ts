// 生命全景统计 - 纯计算函数,无副作用
// 所有"身体累计"类数字均为基于公开生理学常识的估算模型,页面上以 ≈ 呈现

import { calculateAge, daysBetween, formatNumber } from '@/lib/utils';

// ---------- 数字格式化(扩展亿级) ----------
export function formatBigNumber(num: number): string {
  if (num >= 1e8) return `${(num / 1e8).toFixed(1)}亿`;
  if (num >= 1e4) {
    const [int, dec] = (num / 10000).toFixed(1).split('.');
    return `${Number(int).toLocaleString('zh-CN')}${dec !== '0' ? `.${dec}` : ''}万`;
  }
  return formatNumber(num);
}

export function formatDecimalYears(years: number): string {
  return years.toFixed(1);
}

// ---------- 星座 / 生肖 ----------
const ZODIAC_ANIMALS = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];

export function zodiacOf(birthday: Date): string {
  return ZODIAC_ANIMALS[(birthday.getFullYear() - 4) % 12];
}

const STAR_SIGNS: Array<{ name: string; until: [number, number] }> = [
  { name: '摩羯座', until: [1, 19] },
  { name: '水瓶座', until: [2, 18] },
  { name: '双鱼座', until: [3, 20] },
  { name: '白羊座', until: [4, 19] },
  { name: '金牛座', until: [5, 20] },
  { name: '双子座', until: [6, 21] },
  { name: '巨蟹座', until: [7, 22] },
  { name: '狮子座', until: [8, 22] },
  { name: '处女座', until: [9, 22] },
  { name: '天秤座', until: [10, 23] },
  { name: '天蝎座', until: [11, 22] },
  { name: '射手座', until: [12, 21] },
  { name: '摩羯座', until: [12, 31] },
];

export function starSignOf(birthday: Date): string {
  const m = birthday.getMonth() + 1;
  const d = birthday.getDate();
  for (const sign of STAR_SIGNS) {
    if (m < sign.until[0] || (m === sign.until[0] && d <= sign.until[1])) return sign.name;
  }
  return '摩羯座';
}

// ---------- 身体累计统计 ----------
// 每日速率模型(估算):清醒16h 心跳75次/分,睡眠8h 55次/分;呼吸16次/分;
// 睡眠8h/天;三餐/天;步行5000步/天;清醒时眨眼15次/分;口语约1.6万字/天;
// 头发生长约1.2cm/月;心脏泵血约7000升/天;每晚做梦约4-6个
export interface BodyStatItem {
  key: string;
  label: string;
  value: string;
  unit: string;
  model: string; // 展示在 ≈ 注脚里的换算口径
}

export function computeBodyStats(livedDays: number): BodyStatItem[] {
  const livedYears = livedDays / 365.25;
  const heartbeats = livedDays * (16 * 60 * 75 + 8 * 60 * 55);
  const breaths = livedDays * 16 * 1440 * (16 / 24); // 全天16次/分按清醒比例折算
  const sleepYears = (livedDays * 8) / 24 / 365.25;
  const meals = livedDays * 3;
  const steps = livedDays * 5000;
  const blinks = livedDays * 16 * 60 * 15;
  const words = livedDays * 16000;
  const hairMeters = livedYears * 12 * 0.012;
  const bloodLiters = livedDays * 7000;
  const dreams = livedDays * 5;

  return [
    { key: 'heart', label: '心跳', value: formatBigNumber(heartbeats), unit: '次', model: '白天75次/分 · 睡眠55次/分' },
    { key: 'breath', label: '呼吸', value: formatBigNumber(breaths), unit: '次', model: '清醒时16次/分' },
    { key: 'sleep', label: '睡眠', value: sleepYears.toFixed(1), unit: '年', model: '每天8小时折算' },
    { key: 'meal', label: '吃饭', value: formatBigNumber(meals), unit: '顿', model: '每天3顿' },
    { key: 'steps', label: '走路', value: formatBigNumber(steps), unit: '步', model: '每天约5,000步' },
    { key: 'blink', label: '眨眼', value: formatBigNumber(blinks), unit: '次', model: '清醒时15次/分' },
    { key: 'words', label: '说话', value: formatBigNumber(words), unit: '字', model: '每天约16,000字' },
    { key: 'hair', label: '头发长过', value: hairMeters.toFixed(1), unit: '米', model: '约1.2cm/月,从未剪过' },
    { key: 'blood', label: '心脏泵血', value: formatBigNumber(bloodLiters), unit: '升', model: '每天约7,000升' },
    { key: 'dreams', label: '做过的梦', value: formatBigNumber(dreams), unit: '个', model: '每晚约5个' },
  ];
}

// ---------- 剩余清单 ----------
export interface RemainingStatItem {
  key: string;
  label: string;
  value: string;
  unit: string;
  model: string;
}

export function computeRemainingStats(remainingDays: number): RemainingStatItem[] {
  const remainingYears = remainingDays / 365.25;
  return [
    { key: 'meal', label: '还能吃', value: formatBigNumber(remainingDays * 3), unit: '顿饭', model: '每天3顿' },
    { key: 'weekend', label: '还能过', value: formatNumber(Math.floor(remainingDays / 7)), unit: '个周末', model: '每7天一个' },
    { key: 'summer', label: '还能过', value: Math.floor(remainingYears).toString(), unit: '个夏天', model: '每年一个' },
    { key: 'moon', label: '还能看', value: formatNumber(Math.floor(remainingDays / 29.53)), unit: '次月圆', model: '朔望周期29.53天' },
    { key: 'gala', label: '还能看', value: Math.floor(remainingYears).toString(), unit: '届春晚', model: '每年一届' },
    { key: 'cup', label: '还能经历', value: Math.floor(remainingYears / 4).toString(), unit: '届世界杯', model: '每4年一届' },
    { key: 'book', label: '还能读', value: formatNumber(Math.floor(remainingYears * 26)), unit: '本书', model: '两周读一本' },
    { key: 'sunrise', label: '还能看', value: formatNumber(remainingDays), unit: '次日出', model: '如果每天都不错过' },
  ];
}

// ---------- 亲友剩余见面次数 ----------
const MEETINGS_PER_YEAR: Record<string, number> = {
  daily: 365,
  weekly: 52,
  monthly: 12,
  quarterly: 4,
  yearly: 1,
};

export const MEET_FREQUENCY_LABELS: Record<string, string> = {
  daily: '每天见',
  weekly: '每周见',
  monthly: '每月见',
  quarterly: '每季度见',
  yearly: '每年见',
};

export interface LovedOneLifeStats {
  id: string;
  name: string;
  relation: string;
  age: number;
  lifeExpectancy: number;
  remainingYears: number;
  remainingMeetings: number;
  meetFrequency: string;
  healthStatus?: string;
  theirProgressPercent: number;
  city?: string;
  notes?: string;
}

export function computeLovedOneStats(
  lovedOnes: Array<{
    id: string;
    name: string;
    relation: string;
    birthday: Date;
    lifeExpectancy: number;
    meetFrequency: string;
    healthStatus?: string | null;
    city?: string | null;
    notes?: string | null;
  }>,
  myRemainingYears: number
): LovedOneLifeStats[] {
  return lovedOnes.map((lo) => {
    const theirAge = calculateAge(lo.birthday);
    const theirRemainingYears = Math.max(0, lo.lifeExpectancy - theirAge);
    const yearsTogether = Math.max(0, Math.min(myRemainingYears, theirRemainingYears));
    const perYear = MEETINGS_PER_YEAR[lo.meetFrequency] ?? 12;
    return {
      id: lo.id,
      name: lo.name,
      relation: lo.relation,
      age: theirAge,
      lifeExpectancy: lo.lifeExpectancy,
      remainingYears: yearsTogether,
      remainingMeetings: Math.floor(yearsTogether * perYear),
      meetFrequency: lo.meetFrequency,
      healthStatus: lo.healthStatus ?? undefined,
      theirProgressPercent: Math.min(100, (theirAge / lo.lifeExpectancy) * 100),
      city: lo.city ?? undefined,
      notes: lo.notes ?? undefined,
    };
  });
}

// ---------- 一生时间分配 ----------
// 参考公开的"一生时间去哪了"统计模型,按85年口径;实际按 lifeExpectancy 等比缩放
export const ALLOCATION_REFERENCE: Array<{ key: string; label: string; years: number; desc: string }> = [
  { key: 'sleep', label: '睡眠', years: 28.3, desc: '约1/3的人生在床上' },
  { key: 'work', label: '工作', years: 13.0, desc: '全职工作年限' },
  { key: 'school', label: '上学', years: 8.5, desc: '从幼儿园到毕业' },
  { key: 'screen', label: '屏幕娱乐', years: 10.0, desc: '刷手机、看剧、游戏' },
  { key: 'eat', label: '吃饭', years: 4.5, desc: '一日三餐加零食' },
  { key: 'commute', label: '通勤', years: 2.0, desc: '在路上' },
  { key: 'chores', label: '家务琐事', years: 2.5, desc: '买菜做饭打扫' },
  { key: 'sick', label: '生病', years: 1.0, desc: '卧床与挂号' },
];

export function computeAllocation(lifeExpectancy: number) {
  const scale = lifeExpectancy / 85;
  const used = ALLOCATION_REFERENCE.reduce((sum, item) => sum + item.years * scale, 0);
  const freeYears = Math.max(0, lifeExpectancy - used);
  return {
    items: ALLOCATION_REFERENCE.map((item) => ({
      ...item,
      years: item.years * scale,
    })),
    freeYears,
  };
}

// ---------- 人生阶段 ----------
export const LIFE_STAGES: Array<{ key: string; label: string; from: number; to: number; desc: string }> = [
  { key: 'childhood', label: '童年', from: 0, to: 6, desc: '被世界照顾' },
  { key: 'school', label: '求学', from: 6, to: 22, desc: '被分数塑造' },
  { key: 'explore', label: '探索', from: 22, to: 35, desc: '被可能性驱动' },
  { key: 'midfield', label: '中场', from: 35, to: 55, desc: '被责任推着走' },
  { key: 'mastery', label: '掌控', from: 55, to: 70, desc: '被经验成全' },
  { key: 'legacy', label: '传承', from: 70, to: 85, desc: '被时间沉淀' },
];

export function getStageAt(age: number) {
  const current = LIFE_STAGES.find((s) => age >= s.from && age < s.to) ?? LIFE_STAGES[LIFE_STAGES.length - 1];
  const percentInStage = Math.min(100, ((age - current.from) / (current.to - current.from)) * 100);
  return { current, percentInStage };
}

// ---------- 人生立方体(周网格)辅助 ----------
export const WEEKS_PER_YEAR = 52;

/** 章节编号,页面与放映层共用 */
export const CHAPTER_NUMS = ['壹', '贰', '叁', '肆', '伍', '陆', '柒'];

export function totalWeeks(lifeExpectancy: number): number {
  return lifeExpectancy * WEEKS_PER_YEAR;
}

export function livedWeeks(livedDays: number, lifeExpectancy: number): number {
  return Math.min(totalWeeks(lifeExpectancy), Math.floor(livedDays / 7));
}

// 第 i 周的起止日期与年龄
export function weekInfo(birthday: Date, weekIndex: number): { start: Date; end: Date; age: number } {
  const start = new Date(birthday.getTime() + weekIndex * 7 * 86400000);
  const end = new Date(start.getTime() + 6 * 86400000);
  return { start, end, age: Math.floor(weekIndex / WEEKS_PER_YEAR) };
}

// ---------- 心情日历 ----------
export type MoodLevel = 0 | 1 | 2 | 3 | 4;

export function moodToLevel(mood?: string | null): MoodLevel | null {
  switch (mood) {
    case 'grateful':
      return 4;
    case 'good':
      return 3;
    case 'neutral':
      return 2;
    case 'regretful':
      return 1;
    case 'bad':
      return 0;
    default:
      return null;
  }
}

export const MOOD_LABELS: Record<string, string> = {
  good: '不错',
  grateful: '感恩',
  neutral: '平静',
  regretful: '遗憾',
  bad: '糟糕',
};

// ---------- 关键日期 ----------
export function computeKeyDates(birthday: Date, lifeExpectancy: number) {
  const totalDays = lifeExpectancy * 365;
  const lived = daysBetween(birthday, new Date());
  const endDate = new Date(birthday.getTime() + totalDays * 86400000);
  const retireDate = new Date(birthday);
  retireDate.setFullYear(retireDate.getFullYear() + 60);
  const now = new Date();
  return {
    estimatedEndDate: endDate,
    retireDate,
    livedDays: lived,
    daysToRetire: Math.max(0, daysBetween(now, retireDate)),
  };
}
