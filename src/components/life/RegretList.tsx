'use client';

import { useState, useTransition } from 'react';
import { Check, Clock } from 'lucide-react';
import { completeAction } from '@/lib/actions';

interface RegretAction {
  id: string;
  title: string;
  description?: string | null;
  category: string;
  regretScore?: number | null;
  completed: boolean;
  dueDate?: Date | string | null;
}

function urgencyOf(score?: number | null) {
  if (!score) return { label: '值得做', cls: 'bg-amber-500/15 text-amber-300' };
  if (score >= 9) return { label: '不做会死', cls: 'bg-red-500/15 text-red-300' };
  if (score >= 7) return { label: '不做会后悔', cls: 'bg-ember-500/15 text-ember-300' };
  return { label: '值得做', cls: 'bg-amber-500/15 text-amber-300' };
}

export function RegretList({ actions }: { actions: RegretAction[] }) {
  const [pending, startTransition] = useTransition();
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());

  const pendingActions = actions
    .filter((a) => !a.completed && !doneIds.has(a.id))
    .sort((a, b) => (b.regretScore ?? 0) - (a.regretScore ?? 0))
    .slice(0, 5);

  const onComplete = (id: string) => {
    setDoneIds((s) => new Set(s).add(id));
    startTransition(() => completeAction(id));
  };

  return (
    <div className="pointer-events-auto rounded-2xl bg-white/[0.045] p-5 ring-1 ring-white/10 backdrop-blur-md md:p-6">
      <div className="flex items-baseline justify-between">
        <h3 className="font-serif text-lg font-light text-white">不做,以后就没机会了</h3>
        <span className="text-xs text-white/40">{pendingActions.length} 件未做</span>
      </div>

      <div className="mt-4 space-y-3">
        {pendingActions.map((action) => {
          const urgency = urgencyOf(action.regretScore);
          const dueText = action.dueDate
            ? `还剩 ${Math.max(0, Math.ceil((new Date(action.dueDate).getTime() - Date.now()) / 86400000))} 天`
            : undefined;
          return (
            <div key={action.id} className="flex items-start gap-3 rounded-xl border border-white/10 p-3.5 transition-colors hover:border-ember-500/40 hover:bg-white/[0.03]">
              <button
                onClick={() => onComplete(action.id)}
                disabled={pending}
                aria-label={`完成:${action.title}`}
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-ember-400/60 text-ember-300 transition-all hover:bg-ember-500 hover:text-white active:scale-95 disabled:opacity-40"
              >
                <Check className="h-4 w-4" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-white/90">{action.title}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${urgency.cls}`}>{urgency.label}</span>
                  {dueText && (
                    <span className="flex items-center gap-0.5 text-[11px] text-white/40">
                      <Clock className="h-3 w-3" />
                      {dueText}
                    </span>
                  )}
                </div>
                {action.description && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/50">{action.description}</p>}
              </div>
            </div>
          );
        })}
        {pendingActions.length === 0 && <p className="py-6 text-center text-xs text-white/40">都做完了,去创造新的遗憾吧。</p>}
      </div>
    </div>
  );
}
