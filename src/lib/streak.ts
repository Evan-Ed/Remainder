'use server';

import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';

async function getCurrentUser() {
  let user = await prisma.user.findFirst();
  if (!user) {
    user = await prisma.user.create({
      data: {
        name: '我',
        birthday: new Date('1995-01-01'),
        lifeExpectancy: 85,
      },
    });
  }
  return user;
}

/**
  * 每日打卡 - 增加连续天数
  *
  * 设计意图: 让用户每天都有理由打开应用
  * 连续天数本身就是黏性的体现
  */
export async function dailyCheckIn(data: { mood?: string; note?: string }) {
  const user = await getCurrentUser();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 查找今日是否已打卡
  const existing = await prisma.checkIn.findUnique({
    where: {
      userId_date: {
        userId: user.id,
        date: today,
      },
    },
  });

  if (existing) {
    return {
      success: false,
      alreadyCheckedIn: true,
      message: '今天已经打卡了。明天继续。',
    };
  }

  // 计算连续天数
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const isYesterdayChecked = await prisma.checkIn.findUnique({
    where: {
      userId_date: {
        userId: user.id,
        date: yesterday,
      },
    },
  });

  const newStreak = isYesterdayChecked ? user.currentStreak + 1 : 1;

  // 写入打卡记录
  await prisma.checkIn.create({
    data: {
      userId: user.id,
      date: today,
      mood: data.mood,
      note: data.note,
    },
  });

  // 更新用户streak
  await prisma.user.update({
    where: { id: user.id },
    data: {
      currentStreak: newStreak,
      longestStreak: Math.max(user.longestStreak, newStreak),
      lastCheckIn: today,
      totalCheckIns: { increment: 1 },
    },
  });

  revalidatePath('/');
  revalidatePath('/profile');

  return {
    success: true,
    alreadyCheckedIn: false,
    newStreak,
    isFirstCheckIn: user.totalCheckIns === 0,
    message: getStreakMessage(newStreak),
  };
}

function getStreakMessage(streak: number): string {
  if (streak === 1) return '第一天。开始即不凡。';
  if (streak === 7) return '一周连续。你已经比80%的人更认真地对待自己的人生。';
  if (streak === 30) return '一个月。这个数字本身就是一个回答。';
  if (streak === 100) return '100天。你不是在打卡,是在重新塑造自己。';
  if (streak === 365) return '一年。365次选择不逃避。';
  if (streak > 365) return `${streak}天。你比谁都清楚自己在为什么而活。`;
  return `连续${streak}天。继续。`;
}