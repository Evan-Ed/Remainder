import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 计算两个日期之间的天数差
export function daysBetween(start: Date | string, end: Date | string): number {
  const startDate = typeof start === 'string' ? new Date(start) : start;
  const endDate = typeof end === 'string' ? new Date(end) : end;
  const diff = endDate.getTime() - startDate.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

// 计算年龄
export function calculateAge(birthday: Date | string): number {
  const birth = typeof birthday === 'string' ? new Date(birthday) : birthday;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

// 格式化大数字为"X万"等
export function formatNumber(num: number): string {
  if (num >= 10000) {
    return `${(num / 10000).toFixed(1)}万`;
  }
  return num.toLocaleString('zh-CN');
}

// 频率衰减系数
export function getMeetDecay(frequency: string): number {
  const map: Record<string, number> = {
    daily: 1.0,
    weekly: 0.85,
    monthly: 0.6,
    quarterly: 0.4,
    yearly: 0.2,
    rarely: 0.1,
  };
  return map[frequency] ?? 0.5;
}

// 重要他人的"共同剩余时间"评分
export function calculateSharedTime(params: {
  myLifeExpectancy: number;
  myAge: number;
  theirLifeExpectancy: number;
  theirAge: number;
  meetFrequency: string;
}): {
  yearsRemaining: number;
  sharedDays: number;
  qualityScore: number;
} {
  const myRemainingYears = params.myLifeExpectancy - params.myAge;
  const theirRemainingYears = params.theirLifeExpectancy - params.theirAge;
  const yearsRemaining = Math.min(myRemainingYears, theirRemainingYears);
  const sharedDays = Math.floor(yearsRemaining * 365 * getMeetDecay(params.meetFrequency));
  const qualityScore = Math.min(100, Math.floor(sharedDays / 365 * 10));
  return { yearsRemaining, sharedDays, qualityScore };
}

// 格式化日期为中文
export function formatChineseDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

// 关系类型映射
export const RELATION_LABELS: Record<string, string> = {
  parent: '父母',
  parents: '父母',
  grandparents: '祖父母',
  grandparent: '祖父母',
  spouse: '伴侣',
  child: '子女',
  children: '子女',
  sibling: '兄弟姐妹',
  friend: '朋友',
  mentor: '导师',
  other: '其他',
};

// 决策类别
export const DECISION_CATEGORIES: Record<string, string> = {
  major: '选专业',
  career: '就业方向',
  city: '城市选择',
  transition: '职业转型',
  promotion: '晋升路径',
  marriage: '婚姻家庭',
  study: '深造学习',
  other: '其他',
};

// 行动类别
export const ACTION_CATEGORIES: Record<string, { label: string; color: string; icon: string }> = {
  learning: { label: '学习成长', color: 'tag-ember', icon: 'BookOpen' },
  work: { label: '工作事业', color: 'tag-ink', icon: 'Briefcase' },
  relationship: { label: '关系经营', color: 'tag-sage', icon: 'Heart' },
  health: { label: '身心健康', color: 'tag-sage', icon: 'Activity' },
  finance: { label: '财务规划', color: 'tag-ember', icon: 'Coins' },
  interest: { label: '兴趣爱好', color: 'tag-ink', icon: 'Sparkles' },
};