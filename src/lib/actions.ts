'use server';

import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';

// 临时简化用户系统: 取第一个用户作为当前用户
// MVP阶段无登录系统,后续迭代加入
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

// 更新用户档案
export async function updateUserProfile(data: {
  name?: string;
  birthday?: string;
  lifeExpectancy?: number;
  city?: string;
  occupation?: string;
  lifeStage?: string;
  values?: string[];
}) {
  const user = await getCurrentUser();
  await prisma.user.update({
    where: { id: user.id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.birthday && { birthday: new Date(data.birthday) }),
      ...(data.lifeExpectancy && { lifeExpectancy: data.lifeExpectancy }),
      ...(data.city !== undefined && { city: data.city }),
      ...(data.occupation !== undefined && { occupation: data.occupation }),
      ...(data.lifeStage !== undefined && { lifeStage: data.lifeStage }),
      ...(data.values && { values: JSON.stringify(data.values) }),
    },
  });
  revalidatePath('/');
  revalidatePath('/profile');
}

// 添加重要他人
export async function addLovedOne(data: {
  name: string;
  relation: string;
  birthday: string;
  lifeExpectancy?: number;
  city?: string;
  meetFrequency?: string;
  healthStatus?: string;
  notes?: string;
}) {
  const user = await getCurrentUser();
  await prisma.lovedOne.create({
    data: {
      userId: user.id,
      name: data.name,
      relation: data.relation,
      birthday: new Date(data.birthday),
      lifeExpectancy: data.lifeExpectancy ?? 85,
      city: data.city,
      meetFrequency: data.meetFrequency ?? 'monthly',
      healthStatus: data.healthStatus,
      notes: data.notes,
    },
  });
  revalidatePath('/loved-ones');
}

// 删除重要他人
export async function removeLovedOne(id: string) {
  await prisma.lovedOne.delete({ where: { id } });
  revalidatePath('/loved-ones');
}

// 创建决策
export async function createDecision(data: {
  category: string;
  title: string;
  context: string;
  options: Array<{ name: string; pros: string[]; cons: string[] }>;
}) {
  const user = await getCurrentUser();
  await prisma.decision.create({
    data: {
      userId: user.id,
      category: data.category,
      title: data.title,
      context: data.context,
      options: JSON.stringify(data.options),
      status: 'pending',
    },
  });
  revalidatePath('/decisions');
}

// 记录决策选择
export async function recordDecision(data: {
  id: string;
  chosenOption: string;
  reasoning: string;
}) {
  await prisma.decision.update({
    where: { id: data.id },
    data: {
      chosenOption: data.chosenOption,
      reasoning: data.reasoning,
      status: 'done',
      decidedAt: new Date(),
    },
  });
  revalidatePath('/decisions');
}

// 创建行动
export async function createAction(data: {
  title: string;
  description?: string;
  category: string;
  decisionId?: string;
  regretScore?: number;
  dueDate?: string;
  aiSuggested?: boolean;
}) {
  const user = await getCurrentUser();
  await prisma.action.create({
    data: {
      userId: user.id,
      decisionId: data.decisionId,
      title: data.title,
      description: data.description,
      category: data.category,
      regretScore: data.regretScore,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      aiSuggested: data.aiSuggested ?? false,
    },
  });
  revalidatePath('/');
  revalidatePath('/actions');
}

// 标记行动完成
export async function completeAction(id: string) {
  await prisma.action.update({
    where: { id },
    data: { completed: true, completedAt: new Date() },
  });
  revalidatePath('/');
  revalidatePath('/life');
  revalidatePath('/actions');
}

// 删除行动
export async function deleteAction(id: string) {
  await prisma.action.delete({ where: { id } });
  revalidatePath('/actions');
}