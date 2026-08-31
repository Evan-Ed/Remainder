'use client';

import { motion } from 'framer-motion';
import { Check, Trash2, Flame, Clock } from 'lucide-react';
import { completeAction, deleteAction } from '@/lib/actions';
import { ACTION_CATEGORIES } from '@/lib/utils';

interface ActionCardProps {
  action: {
    id: string;
    title: string;
    description?: string | null;
    category: string;
    completed: boolean;
    regretScore?: number | null;
    dueDate?: string | Date | null;
    completedAt?: string | Date | null;
    aiSuggested: boolean;
  };
}

export function ActionCard({ action }: ActionCardProps) {
  const cat = ACTION_CATEGORIES[action.category];
  const isOverdue = action.dueDate && !action.completed && new Date(action.dueDate) < new Date();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`card p-4 ${action.completed ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={() => completeAction(action.id)}
          disabled={action.completed}
          className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 ${
            action.completed
              ? 'bg-sage-500 border-sage-500 text-white'
              : 'border-ink-300 hover:border-ember-500 hover:bg-ember-50'
          }`}
        >
          {action.completed && <Check className="w-3.5 h-3.5" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className={`font-medium text-ink-900 ${action.completed ? 'line-through' : ''}`}>
              {action.title}
            </h3>
            {action.regretScore && action.regretScore >= 7 && !action.completed && (
              <span className="tag tag-ember flex-shrink-0">
                <Flame className="w-3 h-3" />
                不做会后悔
              </span>
            )}
          </div>

          {action.description && (
            <p className="text-sm text-ink-600 mt-1">{action.description}</p>
          )}

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {cat && <span className={`tag ${cat.color}`}>{cat.label}</span>}
            {action.aiSuggested && (
              <span className="tag tag-ink text-[10px]">AI建议</span>
            )}
            {action.dueDate && (
              <span className={`text-xs flex items-center gap-1 ${isOverdue ? 'text-ember-600' : 'text-ink-500'}`}>
                <Clock className="w-3 h-3" />
                {new Date(action.dueDate).toLocaleDateString('zh-CN')}
                {isOverdue && ' · 已逾期'}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={() => deleteAction(action.id)}
          className="text-ink-400 hover:text-ember-600 transition-colors flex-shrink-0"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}