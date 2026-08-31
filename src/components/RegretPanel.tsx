'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, ChevronDown } from 'lucide-react';
import { completeAction } from '@/lib/actions';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface RegretPanelProps {
  actions: Array<{
    id: string;
    title: string;
    description?: string | null;
    category: string;
    completed: boolean;
    regretScore?: number | null;
    dueDate?: string | Date | null;
    completedAt?: string | Date | null;
    aiSuggested: boolean;
  }>;
}

const URGENT_THRESHOLDS = [
  { min: 9, color: 'text-red-600', bg: 'bg-red-50', label: '不做会死' },
  { min: 7, color: 'text-ember-600', bg: 'bg-ember-50', label: '不做会后悔' },
  { min: 5, color: 'text-amber-600', bg: 'bg-amber-50', label: '值得做' },
];

function getUrgency(score: number | null | undefined) {
  if (!score) return null;
  return URGENT_THRESHOLDS.find((t) => score >= t.min) ?? null;
}

/**
  * 后悔清单 - 震撼版
  *
  * 不展示所有行动,只展示最关键的
  * 红色高亮 + 巨大数字 + 紧迫文案
  */
export function RegretPanel({ actions }: RegretPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const pending = actions.filter((a) => !a.completed);
  // 按后悔分数倒序
  const sorted = [...pending].sort((a, b) => (b.regretScore ?? 0) - (a.regretScore ?? 0));

  // 只展示前N个
  const visibleCount = expanded ? sorted.length : Math.min(3, sorted.length);
  const visible = sorted.slice(0, visibleCount);

  if (sorted.length === 0) {
    return (
      <div className="bg-sage-50 border-2 border-sage-200 rounded-3xl p-6 text-center">
        <p className="text-2xl mb-2">🌿</p>
        <p className="text-section text-sage-800">没有挂起的事</p>
        <p className="text-sm text-sage-600 mt-2">趁现在,想想还有什么想做</p>
      </div>
    );
  }

  return (
    <div className="bg-white border-2 border-ember-200 rounded-3xl overflow-hidden shadow-sm">
      {/* 标题栏 */}
      <div className="bg-gradient-to-r from-ember-50 to-white px-5 py-4 border-b border-ember-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-ember-600" />
            <h2 className="text-section">后悔清单</h2>
          </div>
          <span className="text-2xl font-light text-ember-700 font-serif">
            {sorted.length}
            <span className="text-sm text-ink-500 ml-1">件未做</span>
          </span>
        </div>
        <p className="text-xs text-ink-500 mt-1">
          按「不做会后悔」的程度排序 · 红色最紧迫
        </p>
      </div>

      {/* 清单 */}
      <div className="divide-y divide-ink-100">
        <AnimatePresence>
          {visible.map((action, idx) => {
            const urgency = getUrgency(action.regretScore);
            return (
              <motion.div
                key={action.id}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`p-4 ${urgency?.bg ?? ''}`}
              >
                <div className="flex items-start gap-3">
                  {/* 后悔分数巨大显示 */}
                  {action.regretScore && action.regretScore >= 7 && (
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white border-2 border-ember-300 flex flex-col items-center justify-center">
                      <span className={`text-lg font-bold ${urgency?.color ?? 'text-ember-600'}`}>
                        {action.regretScore}
                      </span>
                      <span className="text-[8px] text-ink-500 uppercase">后悔度</span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-ink-900">{action.title}</h3>
                    {action.description && (
                      <p className="text-xs text-ink-600 mt-1 line-clamp-2">
                        {action.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-1.5">
                      {urgency && (
                        <span className={`text-[10px] font-medium ${urgency.color}`}>
                          · {urgency.label}
                        </span>
                      )}
                      {action.dueDate && (
                        <span className="text-[10px] text-ink-500">
                          截止 {new Date(action.dueDate).toLocaleDateString('zh-CN')}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => completeAction(action.id)}
                    className="flex-shrink-0 w-8 h-8 rounded-full border-2 border-ember-300 hover:bg-ember-500 hover:border-ember-500 hover:text-white text-ember-500 flex items-center justify-center transition-all active:scale-95"
                    title="标记完成"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* 展开按钮 */}
      {sorted.length > 3 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full py-3 text-sm text-ink-500 hover:bg-ink-50 flex items-center justify-center gap-1 border-t border-ink-100"
        >
          {expanded ? '收起' : `还有${sorted.length - 3}件`}
          <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </button>
      )}
    </div>
  );
}