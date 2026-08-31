# 余生账本 · Life Planner

> 用生命有限性催化每个人的当下行动

一个 AI Native 的人生规划工具,以死亡倒计时切入,把抽象的后悔成本具象化为可视化数据。

**English summary at the bottom of this README.**

---

## 产品截图

```
┌────────────────────────────────────┐
│     LIFE COUNTDOWN    15:42:08      │
│                                    │
│            你还剩                   │
│         17,876 │                    │
│            天                      │
│                                    │
│     ████████░░░░░░ 38.42%          │
│                                    │
│  47年    564月    21h               │
│                                    │
│ 「如果今天是你最后一天,你会做什么?」 │
└────────────────────────────────────┘

┌────────────────────────────────────┐
│ 🔥 后悔清单           3 件未做      │
├────────────────────────────────────┤
│ ┌──┐                                │
│ │10│ 和爷爷视频通话 · 不做会死      │ 
│ └──┘                       [✓]      │
│ ┌──┐                                │
│ │ 8│ 给妈妈打电话 · 不做会后悔      │
│ └──┘                       [✓]      │
└────────────────────────────────────┘
```

(实际效果请运行后查看)

---

## 核心理念

> 大多数人生遗憾,不是因为不知道该做什么,
> 而是没有意识到不做会失去什么。

余生账本不是任务管理工具,而是把"不做会失去什么"具象化为可视化数据,激发当下的行动。

---

## 三大核心模块

### 1. 死亡倒计时

- 输入生日自动计算已用/剩余天数
- 黑底极大字设计,实时秒数倒数
- 三段式数据展示(年/月/今)
- 每日轮换震撼文案

### 2. 后悔清单

- 不做会后悔的程度 1-10 分打分
- 颜色梯度警告:不做会死 / 不做会后悔 / 值得做
- 按后悔程度自动排序
- 一键标记完成

### 3. 每日打卡 Streak

- 连续天数是核心黏性指标
- 5 种心情可选(不错/平淡/感恩/后悔/很丧)
- 里程碑激励文案
- 火焰色视觉冲击

### 4. 对话 Agent

- 8 种意图识别(添加亲人/添加行动/决策辅助/反思/今日建议等)
- 多轮对话能力(规划中)
- 自然语言录入,降低使用门槛

---

## 技术栈

| 层级 | 技术 |
|-----|------|
| 框架 | Next.js 14 (App Router) |
| 语言 | TypeScript 5.6 |
| 样式 | Tailwind CSS 3.4 |
| 数据库 | SQLite + Prisma 5 |
| 字体 | Noto Sans/Serif SC |
| 动画 | Framer Motion |
| 图标 | Lucide React |
| LLM 接入 | 可选 Claude/OpenAI |

---

## 快速开始

### 前置要求

- Node.js 18+
- npm 9+ (或 pnpm/yarn)

### 安装

```bash
git clone https://github.com/qxiaoxiao1201-lang/life-planner.git
cd life-planner
npm install
```

### 初始化数据库

```bash
npm run db:push      # 创建数据库表
npm run db:seed      # 写入示例数据(可选)
```

### 启动开发服务器

```bash
npm run dev
```

打开浏览器访问 http://localhost:3000

### 生产构建

```bash
npm run build
npm run start
```

---

## 目录结构

```
life-planner/
├── prisma/
│   ├── schema.prisma       数据模型 (User/LovedOne/Decision/Action/CheckIn/Reflection)
│   └── seed.ts             示例数据
├── public/
│   ├── manifest.json       PWA 配置
│   └── icon.svg 余字图标
├── src/
│   ├── app/                Next.js 路由 (App Router)
│   │   ├── page.tsx          首页(倒计时+概览)
│   │   ├── chat/             对话 Agent
│   │   ├── profile/          档案与数据
│   │   ├── privacy/          隐私说明
│   │   ├── api/export/       数据导出 API
│   │   ├── error.tsx         全局错误边界
│   │   └── loading.tsx       Loading 态
│   ├── components/         UI 组件 (15 个)
│   ├── lib/                工具函数与数据层
│   │   ├── prisma.ts         Prisma 客户端
│   │   ├── queries.ts        数据查询
│   │   ├── actions.ts        Server Actions (变更)
│   │   ├── agent.ts          对话 Agent 引擎
│   │   ├── streak.ts         打卡逻辑
│   │   ├── export.ts         数据导出
│   │   └── utils.ts工具函数
│   └── globals.css          全局样式
├── LICENSE                  MIT
└── README.md
```

---

## 数据模型

```prisma
User        // 用户档案
LovedOne    // 重要他人
Decision    // 重大决策
Action      // 行动记录(带后悔评分)
Reflection  // 周期复盘 (预留)
CheckIn     // 每日打卡
```

完整定义见 `prisma/schema.prisma`。

---

## 设计哲学

### 1. 奥卡姆剃刀

只保留最核心的功能。当前只有 3 个页面:
- 首页(倒计时+概览)
- 对话(Agent 录入)
- 档案(数据查看)

其他都通过对话 Agent 自然触发。

### 2. 情感优先于功能

死亡倒计时不展示为"剩余天数",而是巨大的 17,876 这个数字。
后悔清单用红色警告,而不是温和建议。
每日打卡用火焰色,而不是绿色完成。

### 3. 数据隐私优先

所有数据存储在本地 SQLite,不上传任何服务器。
应用不收集任何遥测信息。
提供 JSON 数据导出,用户完全掌控。

---

## 路线图

- [x] V0.1 - 核心 CRUD(亲人/决策/行动)
- [x] V0.2 - 极简 MVP(3 页面 + 对话 Agent)
- [x] V0.3 - 视觉冲击(黑底倒计时 + 后悔清单 + Streak)
- [ ] V0.4 - 真实 LLM 接入(Claude/OpenAI)
- [ ] V0.5 - 多轮对话 Agent(深度问题)
- [ ] V1.0 - 多用户系统 + 云同步
- [ ] V2.0 - 部署到云 + 公开访问

---

## 移动端使用

### 添加到主屏幕 (PWA)

**iOS Safari:**
1. 用 Safari 打开应用
2. 点击底部"分享"按钮
3. 选择"添加到主屏幕"

**Android Chrome:**
1. 用 Chrome 打开应用
2. 点击右上角菜单
3. 选择"添加到主屏幕"

### 局域网访问

默认监听 `0.0.0.0:3000`,同 Wi-Fi 下手机可通过电脑 IP 访问。

---

## 部署

### Vercel 部署

```bash
npm install -g vercel
vercel
```

注意: Vercel 部署需将 SQLite 替换为 PostgreSQL。

### Docker 部署

```bash
docker build -t life-planner .
docker run -p 3000:3000 life-planner
```

Dockerfile 待补充。

---

## 贡献指南

欢迎贡献!请遵循以下流程:

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交改动 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交 Pull Request

### 优先级方向

- 真实 LLM 接入
- 多轮对话 Agent
- 数据可视化
- 移动端 PWA 优化
- 国际化(i18n)

---

## 隐私说明

应用不收集任何用户数据。所有数据存储在本地 SQLite。

详见 `/privacy` 页面或 `LICENSE` 文件。

---

## License

MIT - 详见 [LICENSE](LICENSE) 文件

---

## 致谢

- 用户洞察来源: 用户对人生规划的真实需求与表达
- 设计灵感: 死了么 等死亡情感类产品
- 技术栈: Next.js + Prisma + Tailwind 生态

---

## 联系

- GitHub: [@qxiaoxiao1201-lang](https://github.com/qxiaoxiao1201-lang)
- 项目主页: https://github.com/qxiaoxiao1201-lang/life-planner

---

## English Summary

**Life Planner** is an AI Native life planning tool that uses death countdown as emotional entry point to drive present-moment action.

### Features
- Death countdown visualization with real-time seconds
- Regret list with 1-10 scoring and color-coded urgency
- Daily check-in streak system
- Conversational Agent for natural language data entry

### Tech Stack
Next.js 14 + TypeScript + Prisma + SQLite + Framer Motion

### Quick Start
```bash
npm install && npm run db:push && npm run dev
```

### Philosophy
> Most life regrets come not from not knowing what to do, but from not realizing what you'll lose by not doing it.

---

**如果这个项目对你有帮助,请给一个 ⭐ Star!**