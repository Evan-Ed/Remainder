'use client';

import { useState, useTransition } from 'react';
import { Settings } from 'lucide-react';
import { updateUserProfile } from '@/lib/actions';

interface ProfileEditDialogProps {
  user: {
    id: string;
    name: string;
    birthday: Date | string;
    lifeExpectancy: number;
    city?: string | null;
    occupation?: string | null;
    lifeStage?: string | null;
    values?: string | null;
  };
}

export function ProfileEditDialog({ user }: ProfileEditDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  let values: string[] = [];
  try {
    if (user.values) values = JSON.parse(user.values);
  } catch {}

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      name: form.get('name') as string,
      birthday: form.get('birthday') as string,
      lifeExpectancy: Number(form.get('lifeExpectancy')) || 85,
      city: form.get('city') as string,
      occupation: form.get('occupation') as string,
      lifeStage: form.get('lifeStage') as string,
      values: ((form.get('values') as string) || '').split(/[,，\s]+/).filter(Boolean),
    };

    startTransition(async () => {
      await updateUserProfile(data);
      setOpen(false);
    });
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn-ghost flex items-center gap-1 text-sm"
      >
        <Settings className="w-4 h-4" />
        编辑
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl md:rounded-3xl p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
            <h2 className="text-title mb-4">编辑档案</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-ink-700 mb-1.5 block">姓名</span>
                <input
                  name="name"
                  defaultValue={user.name}
                  className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white focus:outline-none focus:border-ember-400 focus:ring-2 focus:ring-ember-100"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-sm font-medium text-ink-700 mb-1.5 block">生日</span>
                  <input
                    name="birthday"
                    type="date"
                    defaultValue={new Date(user.birthday).toISOString().split('T')[0]}
                    className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-ink-700 mb-1.5 block">期望寿命</span>
                  <input
                    name="lifeExpectancy"
                    type="number"
                    defaultValue={user.lifeExpectancy}
                    min={1}
                    max={120}
                    className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-sm font-medium text-ink-700 mb-1.5 block">所在城市</span>
                <input
                  name="city"
                  defaultValue={user.city ?? ''}
                  className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white focus:outline-none focus:border-ember-400 focus:ring-2 focus:ring-ember-100"
                  placeholder="比如:北京"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-ink-700 mb-1.5 block">职业</span>
                <input
                  name="occupation"
                  defaultValue={user.occupation ?? ''}
                  className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white focus:outline-none focus:border-ember-400 focus:ring-2 focus:ring-ember-100"
                  placeholder="比如:产品经理"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-ink-700 mb-1.5 block">人生阶段</span>
                <select
                  name="lifeStage"
                  defaultValue={user.lifeStage ?? ''}
                  className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white"
                >
                  <option value="">未设置</option>
                  <option value="学生时代">学生时代</option>
                  <option value="职场新人">职场新人</option>
                  <option value="成长期">成长期</option>
                  <option value="转型期">转型期</option>
                  <option value="中年">中年</option>
                  <option value="自由期">自由期</option>
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-medium text-ink-700 mb-1.5 block">我在乎的</span>
                <input
                  name="values"
                  defaultValue={values.join(' ')}
                  className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white focus:outline-none focus:border-ember-400 focus:ring-2 focus:ring-ember-100"
                  placeholder="比如:成长 家庭 自由 创造"
                />
                <span className="text-xs text-ink-400 mt-1 block">用空格或逗号分隔</span>
              </label>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setOpen(false)} className="btn-secondary flex-1">
                  取消
                </button>
                <button type="submit" disabled={isPending} className="btn-primary flex-1">
                  {isPending ? '保存中...' : '保存'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}