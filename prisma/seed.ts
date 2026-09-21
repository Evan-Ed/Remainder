import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 「生命全景」示例人物:陈默
async function main() {
  // 清空现有数据(顺序:先子表)
  await prisma.checkIn.deleteMany();
  await prisma.reflection.deleteMany();
  await prisma.action.deleteMany();
  await prisma.decision.deleteMany();
  await prisma.lovedOne.deleteMany();
  await prisma.user.deleteMany();

  const demoUser = await prisma.user.create({
    data: {
      name: '陈默',
      birthday: new Date('1992-03-18'),
      lifeExpectancy: 85,
      gender: 'male',
      city: '杭州',
      occupation: '产品总监',
      lifeStage: '转型期',
      values: JSON.stringify(['创造', '家庭', '健康', '自由']),
      details: JSON.stringify({
        hometown: '四川 · 成都',
        education: '浙江大学 · 本科',
        mbti: 'INTJ',
        bloodType: 'A',
        heightCm: 176,
        weightKg: 68,
        maritalStatus: '已婚,有一个女儿',
        hobbies: ['跑步', '摄影', '围棋', '爵士乐'],
        motto: '把日子过成值得回忆的样子',
      }),
    },
  });

  // 重要他人:覆盖全部见面频率,制造情感对比(女儿剩余见面极多,爷爷极少)
  await prisma.lovedOne.createMany({
    data: [
      {
        userId: demoUser.id,
        name: '爷爷 陈守拙',
        relation: '祖父母',
        birthday: new Date('1938-02-01'),
        lifeExpectancy: 90,
        city: '成都',
        meetFrequency: 'yearly',
        healthStatus: 'fair',
        notes: '去年摔了一跤后腿脚不便,声音小了,但记性还在',
      },
      {
        userId: demoUser.id,
        name: '父亲 陈建国',
        relation: '父母',
        birthday: new Date('1962-05-02'),
        lifeExpectancy: 82,
        city: '成都',
        meetFrequency: 'quarterly',
        healthStatus: 'fair',
        notes: '高血压,嘴上说不用管,体检报告会偷偷发给我',
      },
      {
        userId: demoUser.id,
        name: '母亲 李秀兰',
        relation: '父母',
        birthday: new Date('1965-11-23'),
        lifeExpectancy: 86,
        city: '成都',
        meetFrequency: 'monthly',
        healthStatus: 'good',
        notes: '每周都问"什么时候回来",囤的腊肉等我回家吃',
      },
      {
        userId: demoUser.id,
        name: '妻子 林晚',
        relation: '伴侣',
        birthday: new Date('1993-07-08'),
        lifeExpectancy: 88,
        city: '杭州',
        meetFrequency: 'daily',
        healthStatus: 'good',
        notes: '大学同学,陪我完成了所有人生重大决策',
      },
      {
        userId: demoUser.id,
        name: '女儿 陈知夏',
        relation: '子女',
        birthday: new Date('2021-10-12'),
        lifeExpectancy: 90,
        city: '杭州',
        meetFrequency: 'daily',
        healthStatus: 'good',
        notes: '今年5岁,最近迷上了问我"星星为什么会眨眼睛"',
      },
    ],
  });

  // 示例决策
  await prisma.decision.create({
    data: {
      userId: demoUser.id,
      category: '城市选择',
      title: '是否搬回成都,离父母近一点',
      context: '在杭州工作9年,事业稳定;父亲高血压,母亲一个人扛着家里的琐事,高铁要7个小时',
      options: JSON.stringify([
        { name: '留在杭州', pros: ['事业与朋友圈都在', '女儿教育环境好'], cons: ['离父母远', '每年只见几面'] },
        { name: '搬回成都', pros: ['陪伴父母', '生活成本低'], cons: ['行业机会少一半', '收入下降'] },
        { name: '杭州+远程', pros: ['两头兼顾'], cons: ['节奏更累', '需要谈判远程资格'] },
      ]),
      chosenOption: null,
      status: 'pending',
    },
  });

  // 后悔清单
  await prisma.action.createMany({
    data: [
      {
        userId: demoUser.id,
        title: '和爷爷视频通话',
        description: '已经14个月没听到他的声音了,妈妈说他总翻看我小时候的照片',
        category: '关系',
        regretScore: 10,
        completed: false,
        dueDate: new Date(Date.now() + 2 * 86400000),
      },
      {
        userId: demoUser.id,
        title: '带女儿去看一次真正的海',
        description: '知夏5岁了,只在绘本里见过海,她说海是"很大很大的蓝色天空"',
        category: '关系',
        regretScore: 9,
        completed: false,
        dueDate: new Date(Date.now() + 30 * 86400000),
      },
      {
        userId: demoUser.id,
        title: '陪父母做一次全面体检',
        description: '上一次陪他们体检还是疫情前,父亲的高血压一直没系统查过',
        category: '健康',
        regretScore: 8,
        completed: false,
        dueDate: new Date(Date.now() + 45 * 86400000),
      },
      {
        userId: demoUser.id,
        title: '报名西湖百公里越野赛',
        description: '跑步第7年,一直在等"准备好的那一天"——其实永远不会准备好',
        category: '兴趣',
        regretScore: 7,
        completed: false,
        dueDate: new Date(Date.now() + 60 * 86400000),
      },
      {
        userId: demoUser.id,
        title: '读完《被讨厌的勇气》',
        description: '买了两年,书签还停在第三章',
        category: '学习',
        regretScore: 6,
        completed: false,
        dueDate: new Date(Date.now() + 14 * 86400000),
      },
      {
        userId: demoUser.id,
        title: '每月给父母打一次电话',
        description: '固定每月第一个周日晚上8点,已经坚持4个月',
        category: '关系',
        regretScore: 8,
        completed: true,
        completedAt: new Date(),
      },
    ],
  });

  // 打卡:过去42天,中间留一个缺口(保证当前连续打卡9天),心情有起伏
  const MOOD_CYCLE = [
    'good', 'good', 'grateful', 'neutral', 'good',
    'good', 'bad', 'neutral', 'good', 'regretful',
    'good', 'good', 'grateful', 'neutral', 'good',
  ];
  const NOTES: Record<number, string> = {
    2: '知夏第一次完整背出一首诗,值了',
    7: '项目黄了,一天的会全白开',
    9: '又没给爷爷打电话,睡前特别不是滋味',
    12: '和林晚去听了场爵士现场,像回到大学',
    24: '体检报告出来了,脂肪肝,该动了',
    30: '跑了个15公里,膝盖还好',
    38: '陪女儿搭了一下午乐高,什么都没干成,但很开心',
  };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const checkIns = [];
  for (let i = 0; i < 42; i++) {
    if (i === 10) continue; // 10天前的缺口 → 当前连续打卡10天
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const mood = MOOD_CYCLE[i % MOOD_CYCLE.length];
    checkIns.push({
      userId: demoUser.id,
      date,
      mood,
      note: NOTES[i],
    });
  }
  await prisma.checkIn.createMany({ data: checkIns });

  // 同步打卡统计到用户(currentStreak = 缺口后的连续天数)
  let streak = 0;
  for (let i = 0; i < 42; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const has = checkIns.some((c) => c.date.getTime() === date.getTime());
    if (has) streak++;
    else break;
  }
  await prisma.user.update({
    where: { id: demoUser.id },
    data: {
      currentStreak: streak,
      longestStreak: streak,
      totalCheckIns: checkIns.length,
      lastCheckIn: today,
    },
  });

  console.log('数据库初始化完成');
  console.log(`创建用户: ${demoUser.name}(陈默 · 1992-03-18 · 杭州)`);
  console.log(`亲人 ${5} 位 · 行动 6 条 · 打卡 ${checkIns.length} 条`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
