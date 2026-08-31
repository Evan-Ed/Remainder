'use client';

import { useState, useTransition } from 'react';
import { Plus } from 'lucide-react';
import { createAction } from '@/lib/actions';

export function AddActionDialog() {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      title: form.get('title') as string,
      description: form.get('description') as string,
      category: form.get('category') as string,
      regretScore: Number(form.get('regretScore')) || 5,
      dueDate: form.get('dueDate') as string,
    };

    startTransition(async () => {
      await createAction(data);
      setOpen(false);
      (e.target as HTMLFormElement).reset();
    });
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn-primary flex items-center gap-1 text-sm px-4 py-2"
      >
        <Plus className="w-4 h-4" />
        添加
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl md:rounded-3xl p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
            <h2 className="text-title mb-4">添加一个行动</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-ink-700 mb-1.5 block">
                  行动 <span className="text-ember-500">*</span>
                </span>
                <input
                  name="title"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white focus:outline-none focus:border-ember-400 focus:ring-2 focus:ring-ember-100"
                  placeholder="比如:给妈妈打电话"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-ink-700 mb-1.5 block">描述</span>
                <textarea
                  name="description"
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white focus:outline-none focus:border-ember-400 focus:ring-2 focus:ring-ember-100"
                  placeholder="为什么这件事重要?"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-sm font-medium text-ink-700 mb-1.5 block">类别</span>
                  <select
                    name="category"
                    className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white"
                  >
                    <option value="relationship">关系经营</option>
                    <option value="learning">学习成长</option>
                    <option value="work">工作事业</option>
                    <option value="health">身心健康</option>
                    <option value="finance">财务规划</option>
                    <option value="interest">兴趣爱好</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-ink-700 mb-1.5 block">截止日期</span>
                  <input
                    name="dueDate"
                    type="date"
                    className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-sm font-medium text-ink-700 mb-2 block">
                  不做会后悔的程度: <span className="text-ember-500">5</span>/10
                </span>
                <input
                  name="regretScore"
                  type="range"
                  min="1"
                  max="10"
                  defaultValue="5"
                  className="w-full accent-ember-500"
                />
                <div className="flex justify-between text-xs text-ink-400 mt-1">
                  <span>无所谓</span>
                  <span>不做会后悔一辈子</span>
                </div>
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