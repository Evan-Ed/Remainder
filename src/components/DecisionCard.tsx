'use client';

import { motion } from 'framer-motion';
import { ChevronRight, CheckCircle2, Circle } from 'lucide-react';
import { DECISION_CATEGORIES } from '@/lib/utils';

interface DecisionCardProps {
  decision: {
    id: string;
    title: string;
    category: string;
    context: string;
    options: string;
    chosenOption?: string | null;
    status: string;
    aiAdvice?: string | null;
    createdAt: string | Date;
    updatedAt?: string | Date;
    userId?: string;
  };
}

export function DecisionCard({ decision }: DecisionCardProps) {
  let parsedOptions: Array<{ name: string; pros: string[]; cons: string[] }> = [];
  try {
    parsedOptions = JSON.parse(decision.options);
  } catch {}

  const isDone = decision.status === 'done';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card p-5 ${isDone ? 'border-sage-200' : ''}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="tag tag-ink">
              {DECISION_CATEGORIES[decision.category] ?? decision.category}
            </span>
            {isDone && (
              <span className="tag tag-sage">
                <CheckCircle2 className="w-3 h-3" />
                已决定
              </span>
            )}
          </div>
          <h3 className="text-section text-ink-900">{decision.title}</h3>
          <p className="text-body text-ink-600 mt-2">{decision.context}</p>
        </div>
      </div>

      {/* 选项展示 */}
      <div className="space-y-2 mt-4">
        {parsedOptions.map((opt, idx) => {
          const isChosen = decision.chosenOption === opt.name;
          return (
            <div
              key={idx}
              className={`rounded-xl p-3 border ${
                isChosen
                  ? 'bg-sage-50 border-sage-300'
                  : 'bg-ink-50/50 border-ink-100'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                {isChosen ? (
                  <CheckCircle2 className="w-4 h-4 text-sage-600" />
                ) : (
                  <Circle className="w-4 h-4 text-ink-400" />
                )}
                <span className={`font-medium ${isChosen ? 'text-sage-700' : 'text-ink-700'}`}>
                  {opt.name}
                </span>
              </div>
              {(opt.pros.length > 0 || opt.cons.length > 0) && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {opt.pros.length > 0 && (
                    <div>
                      <p className="text-sage-600 mb-1">优势</p>
                      <ul className="space-y-0.5">
                        {opt.pros.map((p, i) => (
                          <li key={i} className="text-ink-600">· {p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {opt.cons.length > 0 && (
                    <div>
                      <p className="text-ember-600 mb-1">代价</p>
                      <ul className="space-y-0.5">
                        {opt.cons.map((c, i) => (
                          <li key={i} className="text-ink-600">· {c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {decision.aiAdvice && (
        <div className="mt-4 bg-ember-50/50 rounded-xl p-3 border border-ember-100">
          <p className="text-xs text-ember-700 font-medium mb-1">AI 思考</p>
          <p className="text-sm text-ink-700 italic">{decision.aiAdvice}</p>
        </div>
      )}

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-ink-100">
        <span className="text-xs text-ink-400">
          {new Date(decision.createdAt).toLocaleDateString('zh-CN')}
        </span>
        {!isDone && (
          <button className="text-sm text-ember-600 hover:text-ember-700 flex items-center gap-1">
            <span>做决定</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
}