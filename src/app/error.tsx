'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error('Application error:', error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-full bg-ember-50 flex items-center justify-center">
          <AlertTriangle className="w-10 h-10 text-ember-500" />
        </div>
        <div>
          <h1 className="text-title text-ink-900">出了点问题</h1>
          <p className="text-body text-ink-600 mt-2">
            应用遇到了一个意外错误。
            <br />
            你的数据是安全的,可以尝试刷新页面。
          </p>
        </div>
        <button onClick={reset} className="btn-primary inline-flex items-center gap-2">
          <RefreshCw className="w-4 h-4" />
          重试
        </button>
        {error.digest && (
          <p className="text-xs text-ink-400 font-mono">
            错误代码: {error.digest}
          </p>
        )}
      </div>
    </main>
  );
}