'use server';

import prisma from '@/lib/prisma';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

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

export async function exportUserData(): Promise<string> {
  const user = await getCurrentUser();

  const [lovedOnes, decisions, actions, reflections, checkIns] = await Promise.all([
    prisma.lovedOne.findMany({ where: { userId: user.id } }),
    prisma.decision.findMany({ where: { userId: user.id } }),
    prisma.action.findMany({ where: { userId: user.id } }),
    prisma.reflection.findMany({ where: { userId: user.id } }),
    prisma.checkIn.findMany({ where: { userId: user.id } }),
  ]);

  const exportData = {
    exportedAt: new Date().toISOString(),
    version: '0.3.0',
    user: {
      name: user.name,
      birthday: user.birthday,
      lifeExpectancy: user.lifeExpectancy,
      city: user.city,
      occupation: user.occupation,
      lifeStage: user.lifeStage,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      totalCheckIns: user.totalCheckIns,
    },
    lovedOnes: lovedOnes.map((l) => ({
      name: l.name,
      relation: l.relation,
      birthday: l.birthday,
      lifeExpectancy: l.lifeExpectancy,
      meetFrequency: l.meetFrequency,
      notes: l.notes,
    })),
    decisions: decisions.map((d) => ({
      category: d.category,
      title: d.title,
      context: d.context,
      options: JSON.parse(d.options),
      chosenOption: d.chosenOption,
      status: d.status,
      decidedAt: d.decidedAt,
      createdAt: d.createdAt,
    })),
    actions: actions.map((a) => ({
      title: a.title,
      description: a.description,
      category: a.category,
      regretScore: a.regretScore,
      completed: a.completed,
      completedAt: a.completedAt,
      dueDate: a.dueDate,
      createdAt: a.createdAt,
    })),
    checkIns: checkIns.map((c) => ({
      date: c.date,
      mood: c.mood,
      note: c.note,
    })),
    reflections: reflections.map((r) => ({
      period: r.period,
      periodStart: r.periodStart,
      periodEnd: r.periodEnd,
      wins: JSON.parse(r.wins),
      challenges: JSON.parse(r.challenges),
      learnings: JSON.parse(r.learnings),
      lifeInsights: r.lifeInsights,
    })),
    statistics: {
      totalLovedOnes: lovedOnes.length,
      totalDecisions: decisions.length,
      completedActions: actions.filter((a) => a.completed).length,
      pendingActions: actions.filter((a) => !a.completed).length,
      totalCheckIns: checkIns.length,
    },
  };

  // 写入临时文件
  const fileName = `yusheng-zhangben-export-${new Date().toISOString().split('T')[0]}.json`;
  const filePath = path.join(os.tmpdir(), fileName);
  await fs.writeFile(filePath, JSON.stringify(exportData, null, 2), 'utf-8');

  return filePath;
}