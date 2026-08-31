import type { Metadata, Viewport } from 'next';
import { Noto_Sans_SC, Noto_Serif_SC } from 'next/font/google';
import './globals.css';
import { BottomNav } from '@/components/BottomNav';

const notoSans = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-noto-sans-sc',
  display: 'swap',
});

const notoSerif = Noto_Serif_SC({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-noto-serif-sc',
  display: 'swap',
});

export const metadata: Metadata = {
  title: '余生账本 - 死亡倒计时与人生战略规划',
  description: '用生命有限性催化每个人的当下行动。死亡倒计时为情感入口,AI驱动的人生战略规划引擎。',
  keywords: ['人生规划', '死亡倒计时', '生命规划', '决策辅助', '目标管理'],
  authors: [{ name: '余生账本团队' }],
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#e85d15',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={`${notoSans.variable} ${notoSerif.variable}`}>
      <body className="font-sans antialiased min-h-screen safe-bottom">
        <div className="max-w-2xl mx-auto pb-24 px-4 md:px-6">
          {children}
        </div>
        <BottomNav />
      </body>
    </html>
  );
}