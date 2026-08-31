import { User, Info, Settings, Shield } from 'lucide-react';
import Link from 'next/link';
import { getCurrentUser, getAllActions, getAllLovedOnes } from '@/lib/queries';
import { calculateAge } from '@/lib/utils';
import { ProfileEditDialog } from '@/components/ProfileEditDialog';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const [user, actions, lovedOnes] = await Promise.all([
    getCurrentUser(),
    getAllActions(),
    getAllLovedOnes(),
  ]);
  const age = calculateAge(user.birthday);
  let values: string[] = [];
  try {
    if (user.values) values = JSON.parse(user.values);
  } catch {}

  const completedActions = actions.filter((a) => a.completed).length;
  const pendingActions = actions.filter((a) => !a.completed).length;

  return (
    <main className="py-6 space-y-6">
      <header>
        <h1 className="text-title flex items-center gap-2">
          <User className="w-6 h-6 text-ember-500" />
          档案
        </h1>
      </header>

      {/* 用户档案 */}
      <section className="card p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-section">{user.name}</h2>
            <p className="text-caption mt-1">
              {age}岁 · {user.lifeStage ?? '还在探索人生'}
            </p>
          </div>
          <ProfileEditDialog user={user} />
        </div>

        <div className="space-y-3 text-sm">
          {user.city && (
            <div className="flex justify-between py-2 border-b border-ink-100">
              <span className="text-ink-500">所在城市</span>
              <span className="text-ink-800">{user.city}</span>
            </div>
          )}
          {user.occupation && (
            <div className="flex justify-between py-2 border-b border-ink-100">
              <span className="text-ink-500">职业</span>
              <span className="text-ink-800">{user.occupation}</span>
            </div>
          )}
          <div className="flex justify-between py-2 border-b border-ink-100">
            <span className="text-ink-500">期望寿命</span>
            <span className="text-ink-800">{user.lifeExpectancy}岁</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-ink-500">生日</span>
            <span className="text-ink-800">
              {new Date(user.birthday).toLocaleDateString('zh-CN')}
            </span>
          </div>
        </div>

        {values.length > 0 && (
          <div className="mt-4 pt-4 border-t border-ink-100">
            <p className="text-caption mb-2">我在乎的</p>
            <div className="flex flex-wrap gap-2">
              {values.map((v) => (
                <span key={v} className="tag tag-ember">
                  {v}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 数据概览 */}
      <section className="card p-5">
        <h3 className="text-section mb-3 flex items-center gap-2">
          <Settings className="w-5 h-5 text-ember-500" />
          数据概览
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-ember-50/50 rounded-xl p-4 text-center">
            <p className="text-3xl font-light text-ember-700">{lovedOnes.length}</p>
            <p className="text-caption mt-1">重要的人</p>
          </div>
          <div className="bg-sage-50/50 rounded-xl p-4 text-center">
            <p className="text-3xl font-light text-sage-700">{pendingActions}</p>
            <p className="text-caption mt-1">待办行动</p>
          </div>
          <div className="bg-ink-50/50 rounded-xl p-4 text-center col-span-2">
            <p className="text-3xl font-light text-ink-700">{completedActions}</p>
            <p className="text-caption mt-1">已完成的事</p>
          </div>
        </div>
      </section>

      {/* 重要的人列表 - 极简 */}
      {lovedOnes.length > 0 && (
        <section className="card p-5">
          <h3 className="text-section mb-3">重要的人</h3>
          <div className="space-y-2">
            {lovedOnes.map((l) => (
              <div key={l.id} className="flex items-center justify-between py-2 border-b border-ink-100 last:border-0">
                <span className="text-ink-800">{l.name}</span>
                <span className="text-caption">{calculateAge(l.birthday)}岁</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 关于 */}
      <section className="card p-5">
        <h3 className="text-section flex items-center gap-2 mb-3">
          <Info className="w-5 h-5 text-ember-500" />
          关于余生账本
        </h3>
        <p className="text-body text-ink-700 mb-3">
          一个用生命有限性催化行动的人生规划工具。
        </p>
        <p className="text-sm text-ink-600 italic mb-4">
          大多数人生遗憾,不是因为不知道该做什么,而是没有意识到不做会失去什么。
        </p>
        <div className="space-y-2">
          <a
            href="/api/export"
            className="btn-secondary flex items-center justify-center gap-1 text-sm w-full"
          >
            导出我的数据 JSON
          </a>
          <Link
            href="/privacy"
            className="text-sm text-ink-500 hover:text-ember-600 flex items-center justify-center gap-1 py-2"
          >
            <Shield className="w-3 h-3" />
            隐私说明
          </Link>
        </div>
        <div className="mt-4 pt-4 border-t border-ink-100 text-xs text-ink-500">
          <p>v0.3.0 · 本地存储 · 规则版Agent · 开源 MIT</p>
        </div>
      </section>

      <div className="h-4" />
    </main>
  );
}