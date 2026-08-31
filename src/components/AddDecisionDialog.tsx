'use client';

import { useState, useTransition } from 'react';
import { Plus } from 'lucide-react';
import { createDecision } from '@/lib/actions';

export function AddDecisionDialog() {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [options, setOptions] = useState([
    { name: '', pros: '', cons: '' },
    { name: '', pros: '', cons: '' },
  ]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      category: form.get('category') as string,
      title: form.get('title') as string,
      context: form.get('context') as string,
      options: options
        .filter((o) => o.name)
        .map((o) => ({
          name: o.name,
          pros: o.pros.split(/[,\n]/).map((s) => s.trim()).filter(Boolean),
          cons: o.cons.split(/[,\n]/).map((s) => s.trim()).filter(Boolean),
        })),
    };

    startTransition(async () => {
      await createDecision(data);
      setOpen(false);
      setOptions([
        { name: '', pros: '', cons: '' },
        { name: '', pros: '', cons: '' },
      ]);
    });
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn-primary flex items-center gap-1 text-sm px-4 py-2"
      >
        <Plus className="w-4 h-4" />
        记录
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl md:rounded-3xl p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
            <h2 className="text-title mb-4">记录一个决策</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-ink-700 mb-1.5 block">类别</span>
                <select name="category" className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white">
                  <option value="major">选专业</option>
                  <option value="career">就业方向</option>
                  <option value="city">城市选择</option>
                  <option value="transition">职业转型</option>
                  <option value="promotion">晋升路径</option>
                  <option value="marriage">婚姻家庭</option>
                  <option value="study">深造学习</option>
                  <option value="other">其他</option>
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-medium text-ink-700 mb-1.5 block">决策主题 *</span>
                <input name="title" required className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white focus:outline-none focus:border-ember-400 focus:ring-2 focus:ring-ember-100" placeholder="比如:是否离开北京回老家" />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-ink-700 mb-1.5 block">背景</span>
                <textarea name="context" rows={3} className="w-full px-4 py-2.5 rounded-xl border border-ink-200 bg-white focus:outline-none focus:border-ember-400 focus:ring-2 focus:ring-ember-100" placeholder="为什么这个选择让你纠结?" />
              </label>

              <div>
                <p className="text-sm font-medium text-ink-700 mb-2">候选选项</p>
                <div className="space-y-3">
                  {options.map((opt, idx) => (
                    <div key={idx} className="bg-ink-50/50 rounded-xl p-3 space-y-2">
                      <input
                        value={opt.name}
                        onChange={(e) => {
                          const next = [...options];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setOptions(next);
                        }}
                        placeholder={`选项${idx + 1}名称`}
                        className="w-full px-3 py-2 rounded-lg border border-ink-200 bg-white text-sm focus:outline-none focus:border-ember-400"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <textarea
                          value={opt.pros}
                          onChange={(e) => {
                            const next = [...options];
                            next[idx] = { ...next[idx], pros: e.target.value };
                            setOptions(next);
                          }}
                          rows={2}
                          placeholder="优势 (逗号分隔)"
                          className="px-2 py-1.5 rounded-lg border border-ink-200 bg-white text-xs focus:outline-none focus:border-ember-400"
                        />
                        <textarea
                          value={opt.cons}
                          onChange={(e) => {
                            const next = [...options];
                            next[idx] = { ...next[idx], cons: e.target.value };
                            setOptions(next);
                          }}
                          rows={2}
                          placeholder="代价 (逗号分隔)"
                          className="px-2 py-1.5 rounded-lg border border-ink-200 bg-white text-xs focus:outline-none focus:border-ember-400"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                {options.length < 4 && (
                  <button
                    type="button"
                    onClick={() => setOptions([...options, { name: '', pros: '', cons: '' }])}
                    className="mt-2 text-sm text-ember-600 hover:text-ember-700"
                  >
                    + 添加选项
                  </button>
                )}
              </div>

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