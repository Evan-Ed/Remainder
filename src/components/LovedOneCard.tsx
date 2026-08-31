'use client';

import { motion } from 'framer-motion';
import { User, MapPin, Activity, Calendar } from 'lucide-react';
import { calculateAge, calculateSharedTime, RELATION_LABELS } from '@/lib/utils';

interface LovedOneCardProps {
  lovedOne: {
    id: string;
    name: string;
    relation: string;
    birthday: string | Date;
    lifeExpectancy: number;
    city?: string | null;
    meetFrequency: string;
    healthStatus?: string | null;
    notes?: string | null;
    userId?: string;
    createdAt?: string | Date;
    updatedAt?: string | Date;
  };
  myLifeExpectancy: number;
}

export function LovedOneCard({ lovedOne, myLifeExpectancy }: LovedOneCardProps) {
  const theirAge = calculateAge(lovedOne.birthday);
  const myAge = calculateAge(new Date());

  const sharedTime = calculateSharedTime({
    myLifeExpectancy,
    myAge,
    theirLifeExpectancy: lovedOne.lifeExpectancy,
    theirAge: theirAge,
    meetFrequency: lovedOne.meetFrequency,
  });

  const meetLabel: Record<string, string> = {
    daily: '每天',
    weekly: '每周',
    monthly: '每月',
    quarterly: '每季',
    yearly: '每年',
    rarely: '偶尔',
  };

  const healthLabel: Record<string, { text: string; color: string }> = {
    good: { text: '健康', color: 'text-sage-600' },
    fair: { text: '一般', color: 'text-ember-500' },
    poor: { text: '欠佳', color: 'text-ember-700' },
  };

  const health = lovedOne.healthStatus ? healthLabel[lovedOne.healthStatus] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5 hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-sage-100 flex items-center justify-center">
            <User className="w-6 h-6 text-sage-600" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-medium text-ink-900">{lovedOne.name}</h3>
            <p className="text-caption">{RELATION_LABELS[lovedOne.relation] ?? lovedOne.relation}</p>
          </div>
        </div>
        {health && (
          <span className={`tag ${health.color.includes('sage') ? 'tag-sage' : 'tag-ember'}`}>
            <Activity className="w-3 h-3" />
            {health.text}
          </span>
        )}
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-ink-600">
          <Calendar className="w-4 h-4 text-ink-400" />
          <span>{theirAge}岁 · {lovedOne.lifeExpectancy - theirAge}年后</span>
        </div>
        {lovedOne.city && (
          <div className="flex items-center gap-2 text-sm text-ink-600">
            <MapPin className="w-4 h-4 text-ink-400" />
            <span>{lovedOne.city} · {meetLabel[lovedOne.meetFrequency]}见</span>
          </div>
        )}
      </div>

      {/* 共同时间 */}
      <div className="bg-gradient-to-br from-ember-50 to-ink-50 rounded-xl p-4 border border-ember-100">
        <p className="text-xs text-ink-500 mb-1">预计还能共同度过</p>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-serif font-light text-ember-700">
            {sharedTime.sharedDays.toLocaleString()}
          </span>
          <span className="text-sm text-ink-600">天</span>
        </div>
        <p className="text-xs text-ink-500 mt-2 italic">
          约 {sharedTime.yearsRemaining} 年 · 基于当前见面频率
        </p>
      </div>

      {lovedOne.notes && (
        <p className="text-sm text-ink-600 mt-3 italic border-l-2 border-ink-200 pl-3">
          {lovedOne.notes}
        </p>
      )}
    </motion.div>
  );
}