'use client';

import { useState, useTransition } from 'react';
import { Plus } from 'lucide-react';
import { addLovedOne } from '@/lib/actions';

export function AddLovedOneDialog() {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      name: form.get('name') as string,
      relation: form.get('relation') as string,
      birthday: form.get('birthday') as string,
      lifeExpectancy: Number(form.get('lifeExpectancy')) || 85,
      city: form.get('city') as string,
      meetFrequency: form.get('meetFrequency') as string,
      healthStatus: form.get('healthStatus') as string,
      notes: form.get('notes') as string,
    };

    startTransition(async () => {
      await addLovedOne(data);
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
            <h2 className="text-title mb-4">添加重要的人</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="姓名" required>
                <input name="name" required className="input" placeholder="比如:妈妈" />
              </Field>
              <Field label="关系">
                <select name="relation" className="input">
                  <option value="parent">父母</option>
                  <option value="grandparents">祖父母</option>
                  <option value="spouse">伴侣</option>
                  <option value="child">子女</option>
                  <option value="sibling">兄弟姐妹</option>
                  <option value="friend">朋友</option>
                  <option value="mentor">导师</option>
                  <option value="other">其他</option>
                </select>
              </Field>
              <Field label="生日" required>
                <input name="birthday" type="date" required className="input" />
              </Field>
              <Field label="期望寿命">
                <input name="lifeExpectancy" type="number" defaultValue={85} min={1} max={120} className="input" />
              </Field>
              <Field label="所在城市">
                <input name="city" className="input" placeholder="比如:老家" />
              </Field>
              <Field label="见面频率">
                <select name="meetFrequency" defaultValue="monthly" className="input">
                  <option value="daily">每天</option>
                  <option value="weekly">每周</option>
                  <option value="monthly">每月</option>
                  <option value="quarterly">每季</option>
                  <option value="yearly">每年</option>
                  <option value="rarely">偶尔</option>
                </select>
              </Field>
              <Field label="健康状况">
                <select name="healthStatus" defaultValue="good" className="input">
                  <option value="good">健康</option>
                  <option value="fair">一般</option>
                  <option value="poor">欠佳</option>
                </select>
              </Field>
              <Field label="备注">
                <textarea name="notes" rows={2} className="input" placeholder="比如:身体硬朗,爱喝茶" />
              </Field>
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

      <style jsx>{`
        .input {
          @apply w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white focus:outline-none focus:border-ember-400 focus:ring-2 focus:ring-ember-100 transition-all;
        }
      `}</style>
    </>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink-700 mb-1.5 block">
        {label}
        {required && <span className="text-ember-500 ml-1">*</span>}
      </span>
      {children}
    </label>
  );
}