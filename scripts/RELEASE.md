# GitHub 发布指南

## 当前状态

✅ 本地代码已完成并提交
- Commit: `f07fe5e`
- 44 个文件,10882 行代码
- 仓库目录: `/home/evan/life-planner`

❌ 尚未推送到 GitHub(需要你的凭证)

## 推荐发布步骤

### 方案A: 使用一键脚本 (推荐)

```bash
# 1. 在 GitHub 创建空仓库 (https://github.com/new)
#    - 仓库名: life-planner
#    - 描述: 余生账本 · 用生命有限性催化每个人的当下行动
#    - 设为 Public
#    - 不要勾选任何初始化选项

# 2. 设置环境变量
export GITHUB_TOKEN=ghp_your_token_here

# 3. 运行发布脚本
cd /home/evan/life-planner
bash scripts/publish-to-github.sh
```

### 方案B: 手动 push

```bash
# 1. 在 GitHub 创建空仓库

# 2. 添加远程并推送
cd /home/evan/life-planner
git remote add origin https://github.com/qxiaoxiao1201-lang/life-planner.git
git push -u origin main
```

如果使用 HTTPS 且需要认证,使用 Personal Access Token:
- 访问 https://github.com/settings/tokens
- 创建 token (勾选 repo 权限)
- 用户名输入: `qxiaoxiao1201-lang`
- 密码输入: token 字符串

### 方案C: 配置 SSH

```bash
# 1. 生成新 SSH key
ssh-keygen -t ed25519 -C "your_email@example.com"

# 2. 添加到 GitHub
#    https://github.com/settings/keys

# 3. 测试连接
ssh -T git@github.com

# 4. push
git remote add origin git@github.com:qxiaoxiao1201-lang/life-planner.git
git push -u origin main
```

## GitHub 仓库建议设置

创建仓库后,建议配置:

### About
- Website: (暂时留空)
- Topics: `nextjs`, `typescript`, `ai-native`, `life-planner`, `prisma`, `tailwindcss`, `productivity`

### Releases
创建 v0.3.0 release,附上 changelog

### Pages
暂时不开启

### Discussions
开启 Discussions,方便社区互动

## 发布后建议

1. 添加 Star 计数 badge 到 README
2. 写一篇发布博客(掘金/V2EX/小红书)
3. 在 LTC 团队内部传阅
4. 在社交媒体宣布

## 发布公告模板 (中文)

```markdown
🎉 余生账本 开源了

一个用死亡倒计时切入的人生规划工具。
把抽象的后悔成本具象化为可视化数据,让你意识到"不做会失去什么"。

主要特性:
- 🖤 黑底极大字死亡倒计时
- 🔥 后悔清单 + 1-10 分打分
- 📅 连续打卡 + 心情记录
- 💬 对话式 Agent 录入

技术栈: Next.js 14 + TypeScript + Prisma + SQLite
代码: https://github.com/qxiaoxiao1201-lang/life-planner
本地启动: npm install && npm run db:push && npm run dev

如果你也想做"不后悔清单",欢迎试用 + Star ⭐
```

## 发布公告模板 (英文)

```markdown
🚀 Just open-sourced: Life Planner

An AI Native life planning tool with death countdown as emotional entry.
Turns "what you'll regret" into visible data.

Features:
- 🖤 Death countdown with real-time seconds
- 🔥 Regret list with 1-10 scoring
- 📅 Daily check-in streak + mood tracking
- 💬 Conversational Agent for data entry

Stack: Next.js 14 + TypeScript + Prisma + SQLite
GitHub: https://github.com/qxiaoxiao1201-lang/life-planner

If you've ever felt "I'll do it tomorrow" about something important,
this tool is for you.

⭐ Welcome to try and star!
```