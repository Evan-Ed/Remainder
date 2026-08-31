#!/usr/bin/env bash
# 一键发布到 GitHub
# 用法:
#   1. 在 GitHub 网页上创建空仓库 (不要初始化)
#   2. 设置环境变量:
#      export GITHUB_TOKEN=ghp_xxx
#      export GITHUB_USER=qxiaoxiao1201-lang
#      export GITHUB_REPO=life-planner
#   3. 运行此脚本: bash scripts/publish-to-github.sh

set -e

if [ -z "$GITHUB_TOKEN" ]; then
  echo "❌ 请先设置 GITHUB_TOKEN 环境变量"
  echo "   export GITHUB_TOKEN=ghp_xxx"
  exit 1
fi

GITHUB_USER="${GITHUB_USER:-qxiaoxiao1201-lang}"
GITHUB_REPO="${GITHUB_REPO:-life-planner}"

echo "📦 准备推送到 GitHub..."
echo "   用户: $GITHUB_USER"
echo "   仓库: $GITHUB_REPO"

# 检查仓库是否存在
echo ""
echo "🔍 检查远程仓库..."
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" \
  -H "Authorization: token $GITHUB_TOKEN" \
  "https://api.github.com/repos/$GITHUB_USER/$GITHUB_REPO")

if [ "$HTTP_CODE" = "404" ]; then
  echo "📝 仓库不存在,创建中..."
  curl -s -X POST \
    -H "Authorization: token $GITHUB_TOKEN" \
    -H "Accept: application/vnd.github+json" \
    "https://api.github.com/user/repos" \
    -d "{\"name\":\"$GITHUB_REPO\",\"description\":\"余生账本 · 用生命有限性催化每个人的当下行动\",\"private\":false}" \
    -o /tmp/repo-create.json

  if grep -q '"id"' /tmp/repo-create.json 2>/dev/null; then
    echo "✅ 仓库创建成功"
  else
    echo "❌ 仓库创建失败:"
    cat /tmp/repo-create.json
    exit 1
  fi
elif [ "$HTTP_CODE" = "200" ]; then
  echo "✅ 仓库已存在"
else
  echo "❌ 检查仓库失败: HTTP $HTTP_CODE"
  exit 1
fi

# 添加远程仓库
echo ""
echo "🔗 添加远程仓库..."
git remote remove origin 2>/dev/null || true
git remote add origin "https://$GITHUB_TOKEN@github.com/$GITHUB_USER/$GITHUB_REPO.git"

# 推送
echo ""
echo "🚀 推送代码..."
git push -u origin main --force

echo ""
echo "✅ 发布完成!"
echo "📍 仓库地址: https://github.com/$GITHUB_USER/$GITHUB_REPO"