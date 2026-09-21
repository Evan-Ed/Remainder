import Link from 'next/link';
import { Shield, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: '隐私说明 · 余生账本',
};

export default function PrivacyPage() {
  return (
    <main className="py-6 space-y-6">
      <header className="flex items-center gap-3">
        <Link href="/" className="text-ink-500 hover:text-ember-600">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-title flex items-center gap-2">
          <Shield className="w-6 h-6 text-ember-500" />
          隐私说明
        </h1>
      </header>

      <section className="card p-6 space-y-4">
        <div>
          <h2 className="text-section mb-2">数据存储</h2>
          <p className="text-body text-ink-700">
            余生账本是本地优先应用。所有数据存储在你的设备本地 SQLite 数据库中,
            我们无法访问你的个人数据,也不收集任何遥测信息。
          </p>
        </div>

        <div>
          <h2 className="text-section mb-2">数据收集</h2>
          <p className="text-body text-ink-700">
            应用不收集以下信息:
          </p>
          <ul className="text-body text-ink-600 mt-2 space-y-1 list-disc list-inside">
            <li>个人身份信息(姓名/邮箱/手机号)</li>
            <li>位置信息</li>
            <li>设备识别码</li>
            <li>使用行为分析</li>
            <li>任何第三方追踪</li>
          </ul>
        </div>

        <div>
          <h2 className="text-section mb-2">网络通信</h2>
          <p className="text-body text-ink-700">
            除可选的 AI Agent 接入外,应用不发送任何数据到远程服务器。
            所有计算在本地进行。
          </p>
        </div>

        <div>
          <h2 className="text-section mb-2">数据导出</h2>
          <p className="text-body text-ink-700">
            你可以随时导出所有数据为 JSON 格式。
            你也可以随时删除本地数据库,数据将彻底消失。
          </p>
        </div>

        <div>
          <h2 className="text-section mb-2">开源透明</h2>
          <p className="text-body text-ink-700">
            本应用完全开源,你可以在 GitHub 上审查所有代码,
            也可以自行部署修改版本。
          </p>
        </div>

        <div className="pt-4 border-t border-ink-100">
          <p className="text-xs text-ink-500">
            本说明可能随版本更新而调整,以 GitHub 仓库 README 为准。
          </p>
        </div>
      </section>

      <Link href="/" className="btn-secondary inline-flex items-center gap-1">
        <ArrowLeft className="w-4 h-4" />
        返回首页
      </Link>
    </main>
  );
}