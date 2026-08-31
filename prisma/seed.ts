import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 清空现有数据
  await prisma.reflection.deleteMany();
  await prisma.action.deleteMany();
  await prisma.decision.deleteMany();
  await prisma.lovedOne.deleteMany();
  await prisma.user.deleteMany();

  // 创建示例用户
  const demoUser = await prisma.user.create({
    data: {
      name: '示例用户',
      birthday: new Date('1995-06-15'),
      lifeExpectancy: 85,
      gender: 'male',
      city: '北京',
      occupation: '互联网产品经理',
      lifeStage: '职场新人',
      values: JSON.stringify(['成长', '家庭', '自由', '创造']),
    },
  });

  // 添加重要他人
  await prisma.lovedOne.createMany({
    data: [
      {
        userId: demoUser.id,
        name: '父亲',
        relation: '父母',
        birthday: new Date('1965-03-20'),
        lifeExpectancy: 82,
        city: '老家',
        meetFrequency: 'quarterly',
        healthStatus: 'good',
        notes: '身体硬朗',
      },
      {
        userId: demoUser.id,
        name: '母亲',
        relation: '父母',
        birthday: new Date('1968-08-10'),
        lifeExpectancy: 86,
        city: '老家',
        meetFrequency: 'quarterly',
        healthStatus: 'good',
        notes: '需要多关心',
      },
      {
        userId: demoUser.id,
        name: '爷爷',
        relation: '祖父母',
        birthday: new Date('1945-12-01'),
        lifeExpectancy: 78,
        city: '老家',
        meetFrequency: 'yearly',
        healthStatus: 'fair',
        notes: '已经80多了',
      },
    ],
  });

  // 添加示例决策
  await prisma.decision.create({
    data: {
      userId: demoUser.id,
      category: '职业转型',
      title: '是否离开北京回老家',
      context: '在北京工作5年,房价高,父母逐渐老去',
      options: JSON.stringify([
        { name: '留在北京', pros: ['机会多', '收入高'], cons: ['房价压力', '远离父母'] },
        { name: '回老家', pros: ['陪伴父母', '生活压力小'], cons: ['机会少', '收入降'] },
        { name: '折中方案', pros: ['平衡机会与家庭'], cons: ['通勤辛苦'] },
      ]),
      chosenOption: null,
      status: 'pending',
    },
  });

  // 添加示例行动
  await prisma.action.createMany({
    data: [
      {
        userId: demoUser.id,
        title: '每月给父母打一次电话',
        description: '主动关心父母生活,建立稳定联系节奏',
        category: '关系',
        regretScore: 8,
        completed: true,
        completedAt: new Date(),
        dueDate: new Date(),
      },
      {
        userId: demoUser.id,
        title: '本周读完《被讨厌的勇气》',
        description: '提升认知,寻找内心自由',
        category: '学习',
        regretScore: 6,
        completed: false,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      {
        userId: demoUser.id,
        title: '和爷爷视频通话',
        description: '已经一年多没见了',
        category: '关系',
        regretScore: 10,
        completed: false,
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  console.log('数据库初始化完成');
  console.log(`创建用户: ${demoUser.name}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });