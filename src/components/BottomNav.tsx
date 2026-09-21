'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, MessageCircle, User, Compass } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: '首页', icon: Home },
  { href: '/life', label: '全景', icon: Compass },
  { href: '/chat', label: '聊聊', icon: MessageCircle },
  { href: '/profile', label: '档案', icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  // 生命全景是全屏沉浸页,底部栏会压住画面与图例,交给页内的返回入口
  if (pathname === '/life') return null;

  return (
    <nav
      data-app-nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-t border-ink-200/50 safe-bottom"
    >
      <div className="max-w-2xl mx-auto px-2">
        <div className="flex items-center justify-around py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all min-w-[68px] md:min-w-[80px]',
                  isActive
                    ? 'text-ember-600 bg-ember-50'
                    : 'text-ink-500 hover:text-ink-800'
                )}
              >
                <Icon className={cn('w-5 h-5', isActive && 'animate-pulse-soft')} />
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}