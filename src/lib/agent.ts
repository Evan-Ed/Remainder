/**
 * 简单版 Agent 引擎
 *
 * 设计原则:
 * 1. 不依赖 LLM API(避免消耗 token)
 * 2. 基于规则和模板生成回应
 * 3. 解析用户意图并触发相应操作
 * 4. 可在后续版本中无缝接入 Claude/OpenAI
 */

import prisma from './prisma';
import { calculateAge, calculateSharedTime } from './utils';

export type AgentIntent =
  | 'add_loved_one'
  | 'add_action'
  | 'add_decision'
  | 'reflect'
  | 'suggest_today'
  | 'complete_action'
  | 'view_status'
  | 'unknown'
  | 'chat';

export interface AgentResponse {
  intent: AgentIntent;
  message: string;
  data?: Record<string, any>;
  actions?: Array<{
    label: string;
    type: 'primary' | 'secondary';
    href?: string;
    onClick?: string;
  }>;
}

function detectIntent(input: string): AgentIntent {
  const lower = input.toLowerCase().trim();

  if (/我(妈妈|爸爸|妈|爸|爷|奶奶|姥|姥爷|姥姥|爷爷|孩子|老婆|老公|伴侣|朋友|导师)/.test(input)) {
    return 'add_loved_one';
  }

  if (/提醒我|帮我记|我要|我想.*做|该做/.test(input)) {
    return 'add_action';
  }

  if (/我该.*还是|选a还是|选b还是|怎么选|纠结|该不该|要不要|[?？]$/.test(input)) {
    return 'add_decision';
  }

  if (/今天.*了|这周.*了|做了什么|后悔|反思|总结|复盘/.test(input)) {
    return 'reflect';
  }

  if (/今天该做什么|接下来|建议|提示|下一步|该怎么办/.test(input)) {
    return 'suggest_today';
  }

  if (/完成|做完了|完成了/.test(input)) {
    return 'complete_action';
  }

  if (/还剩|多少天|什么状态|进度/.test(input)) {
    return 'view_status';
  }

  if (/你好|hi|hello|在吗/.test(lower)) {
    return 'chat';
  }

  return 'unknown';
}

async function handleAddLovedOneIntent(input: string, userId: string): Promise<AgentResponse> {
  const relationMatch = input.match(/(妈妈|爸爸|妈|爸|爷|奶奶|姥|姥爷|姥姥|爷爷|孩子|老婆|老公|伴侣|朋友|导师)/);
  const nameMatch = input.match(/叫(.+?)[,,]/);
  const ageMatch = input.match(/(\d+)岁/);

  const relationMap: Record<string, string> = {
    妈妈: 'parent', 妈: 'parent',
    爸爸: 'parent', 爸: 'parent',
    爷: 'grandparents', 爷爷: 'grandparents', 奶奶: 'grandparents',
    姥爷: 'grandparents', 姥姥: 'grandparents',
    孩子: 'child',
    老婆: 'spouse', 老公: 'spouse', 伴侣: 'spouse',
    朋友: 'friend', 导师: 'mentor',
  };

  if (!relationMatch) {
    return {
      intent: 'add_loved_one',
      message: '你想添加谁?可以说:\n\n· "我妈妈叫XX,62岁"\n· "我爷爷80岁,在老家"\n· "添加朋友小李"',
    };
  }

  const relation = relationMap[relationMatch[1]] ?? 'other';
  const name = nameMatch?.[1]?.trim() ?? '未命名';
  const age = ageMatch ? parseInt(ageMatch[1]) : 50;
  const birthday = new Date(Date.now() - age * 365 * 24 * 60 * 60 * 1000);

  await prisma.lovedOne.create({
    data: {
      userId,
      name,
      relation,
      birthday,
      meetFrequency: 'monthly',
    },
  });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return {
      intent: 'add_loved_one',
      message: '已添加,但你的档案还没设置。',
    };
  }

  const sharedTime = calculateSharedTime({
    myLifeExpectancy: user.lifeExpectancy,
    myAge: calculateAge(user.birthday),
    theirLifeExpectancy: 85,
    theirAge: age,
    meetFrequency: 'monthly',
  });

  return {
    intent: 'add_loved_one',
    message: `已添加 **${name}** 到你重要的人。\n\n基于当前情况,我们还能共同度过大约 **${sharedTime.sharedDays.toLocaleString()} 天** (${sharedTime.yearsRemaining}年)。\n\n见面频率会影响这个数字,可以在档案里调整。`,
  };
}

async function handleAddActionIntent(input: string, userId: string): Promise<AgentResponse> {
  const title = input.replace(/提醒我|我要|帮我记/, '').trim() || input;

  await prisma.action.create({
    data: {
      userId,
      title,
      category: 'relationship',
      regretScore: 7,
    },
  });

  return {
    intent: 'add_action',
    message: `已添加行动:**${title}**\n\n这类关于家人的事,我默认标了较高的"不做会后悔"分数。\n\n还想添加什么吗?`,
    actions: [{ label: '查看档案', type: 'secondary', href: '/profile' }],
  };
}

function handleDecisionIntent(input: string): AgentResponse {
  return {
    intent: 'add_decision',
    message: `听到你在纠结"${input}"。让我帮你梳理一下。\n\n回答这三个问题会很有帮助:\n\n1. **如果什么都不变,5年后你会怎样?**\n2. **你最害怕哪个选择的哪个具体结果?**\n3. **如果有个人完全信任你,你最希望谁告诉你怎么做?**\n\n这三个问题没有标准答案,但回答完,你大概率会知道该怎么选。`,
  };
}

async function handleReflectIntent(input: string, userId: string): Promise<AgentResponse> {
  const actions = await prisma.action.findMany({
    where: { userId, completed: true },
    orderBy: { completedAt: 'desc' },
    take: 5,
  });

  const lovedOnes = await prisma.lovedOne.count({ where: { userId } });

  let message = '';

  if (actions.length === 0) {
    message = '你最近没有完成的事。';
  } else {
    message = `最近你完成了 ${actions.length} 件事:\n\n`;
    actions.slice(0, 3).forEach((a) => {
      message += `· ${a.title}\n`;
    });
    message += `\n这些事每一件都在拉近你和重要的人的距离。`;
  }

  if (lovedOnes > 0) {
    message += `\n\n你现在的生命中,有 ${lovedOnes} 位重要的人。`;
  }

  return { intent: 'reflect', message };
}

async function handleSuggestIntent(userId: string): Promise<AgentResponse> {
  const lovedOnes = await prisma.lovedOne.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 3,
  });
  const pendingActions = await prisma.action.findMany({
    where: { userId, completed: false },
    orderBy: { regretScore: 'desc' },
    take: 3,
  });

  let message = '基于你当前的情况:\n\n';

  if (lovedOnes.length > 0) {
    const top = lovedOnes[0];
    message += `**${top.name}** 是你最久没联系的人吗? 打个电话只需要 5 分钟,但能温暖一整天。\n\n`;
  }

  if (pendingActions.length > 0) {
    message += `还有这些事没做:\n`;
    pendingActions.forEach((a) => {
      message += `· ${a.title}\n`;
    });
  } else {
    message += `你现在没有挂起的事。建议给某个重要的人打个电话,或者写下今天最想做的事。\n`;
  }

  return { intent: 'suggest_today', message };
}

async function handleStatusIntent(userId: string): Promise<AgentResponse> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return { intent: 'view_status', message: '请先设置档案' };
  }

  const age = calculateAge(user.birthday);
  const remaining = user.lifeExpectancy - age;
  const daysRemaining = remaining * 365;

  return {
    intent: 'view_status',
    message: `${user.name},你${age}岁,还剩大约 **${remaining} 年**(${daysRemaining.toLocaleString()} 天)。\n\n这些时间,你想怎么用?`,
  };
}

export async function generateAgentResponse(
  userId: string,
  input: string
): Promise<AgentResponse> {
  const intent = detectIntent(input);
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    return {
      intent: 'unknown',
      message: '请先在档案页设置你的基本信息,这样我才能更好地帮你。',
      actions: [{ label: '去设置', type: 'primary', href: '/profile' }],
    };
  }

  if (intent === 'add_loved_one') return await handleAddLovedOneIntent(input, userId);
  if (intent === 'add_action') return await handleAddActionIntent(input, userId);
  if (intent === 'add_decision') return handleDecisionIntent(input);
  if (intent === 'reflect') return await handleReflectIntent(input, userId);
  if (intent === 'suggest_today') return await handleSuggestIntent(userId);
  if (intent === 'view_status') return await handleStatusIntent(userId);

  if (intent === 'complete_action') {
    return {
      intent: 'complete_action',
      message: '恭喜!完成后,可以再来和我聊聊下一个目标。',
    };
  }

  if (intent === 'chat') {
    return {
      intent: 'chat',
      message: `${user.name},你好。我是余生账本的agent。我可以帮你:\n\n· 记录重要的人(比如"我妈妈叫张丽,62岁")\n· 记录要做的事(比如"提醒我下周给爷爷打电话")\n· 帮你梳理纠结的选择\n· 提醒你今天该做什么\n\n想试试?`,
    };
  }

  return {
    intent: 'unknown',
    message: `没完全理解你的意思。你可以这样跟我说:\n\n· "我妈妈叫XX,62岁"  → 记录亲人\n· "提醒我下周给爷爷打电话"  → 添加行动\n· "我该考研还是工作"  → 决策辅助\n· "今天该做什么"  → 今日建议\n\n或者直接问任何关于人生规划的问题。`,
  };
}

export async function getGreeting(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const lovedOnesCount = await prisma.lovedOne.count({ where: { userId } });
  const pendingCount = await prisma.action.count({ where: { userId, completed: false } });

  if (!user) {
    return '你好。我是余生账本的agent。让我先认识一下你。';
  }

  const hour = new Date().getHours();
  const timeOfDay = hour < 6 ? '凌晨' : hour < 12 ? '早上' : hour < 18 ? '下午' : '晚上';

  if (lovedOnesCount === 0) {
    return `${timeOfDay}好,${user.name}。我们还没有你重要的人的信息。\n\n试着告诉我:"我妈妈叫XX,62岁" 或 "添加爷爷"。这样我才能帮你看你们还剩多少共同时间。`;
  }

  if (pendingCount === 0) {
    return `${timeOfDay}好,${user.name}。你今天没有挂起的事。\n\n要不要我帮你想一件值得今天做的小事?或者告诉我你最近在纠结什么。`;
  }

  return `${timeOfDay}好,${user.name}。你有 ${pendingCount} 件想做的事,${lovedOnesCount} 位重要的人。\n\n想做什么?可以问我"今天该做什么",或者直接说想做的事。`;
}