import prisma from '@/lib/prisma';
import { calculateAge, daysBetween } from '@/lib/utils';

export async function getCurrentUser() {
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

export async function getLifeOverview() {
  const user = await getCurrentUser();
  const lovedOnes = await prisma.lovedOne.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'asc' },
  });
  const allActions = await prisma.action.findMany({
    where: { userId: user.id },
    orderBy: [{ completed: 'asc' }, { regretScore: 'desc' }, { dueDate: 'asc' }],
  });
  const pendingDecisions = await prisma.decision.findMany({
    where: { userId: user.id, status: 'pending' },
    orderBy: { createdAt: 'desc' },
    take: 3,
  });

  // 检查今天是否已打卡
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayCheckIn = await prisma.checkIn.findUnique({
    where: {
      userId_date: {
        userId: user.id,
        date: today,
      },
    },
  });

  const age = calculateAge(user.birthday);
  const totalDays = user.lifeExpectancy * 365;
  const livedDays = daysBetween(user.birthday, today);
  const remainingDays = Math.max(0, totalDays - livedDays);
  const progressPercent = Math.min(100, (livedDays / totalDays) * 100);

  return {
    user,
    age,
    livedDays,
    remainingDays,
    progressPercent,
    lovedOnes,
    actions: allActions,
    pendingDecisions,
    streak: {
      current: user.currentStreak,
      longest: user.longestStreak,
      total: user.totalCheckIns,
      todayCheckedIn: !!todayCheckIn,
    },
  };
}

export async function getAllDecisions() {
  const user = await getCurrentUser();
  return prisma.decision.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getAllActions() {
  const user = await getCurrentUser();
  return prisma.action.findMany({
    where: { userId: user.id },
    orderBy: [{ completed: 'asc' }, { regretScore: 'desc' }, { dueDate: 'asc' }],
  });
}

export async function getAllLovedOnes() {
  const user = await getCurrentUser();
  return prisma.lovedOne.findMany({
    where: { userId: user.id },
    orderBy: { birthday: 'asc' },
  });
}