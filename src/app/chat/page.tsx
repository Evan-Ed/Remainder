import { MessageCircle } from 'lucide-react';
import { ChatInterface } from '@/components/ChatInterface';
import { getCurrentUser } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function ChatPage() {
  const user = await getCurrentUser();

  return (
    <main className="py-6 flex flex-col h-[calc(100vh-120px)]">
      <header className="mb-4">
        <h1 className="text-title flex items-center gap-2">
          <MessageCircle className="w-6 h-6 text-ember-500" />
          和我聊聊
        </h1>
        <p className="text-caption mt-1">
          告诉我想做的事,或问任何关于人生的问题
        </p>
      </header>

      <ChatInterface userId={user.id} />
    </main>
  );
}