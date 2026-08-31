'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles } from 'lucide-react';
import { generateAgentResponse, getGreeting, type AgentResponse } from '@/lib/agent';

interface Message {
  id: string;
  role: 'user' | 'agent';
  content: string;
  actions?: AgentResponse['actions'];
  timestamp: Date;
}

interface ChatInterfaceProps {
  userId: string;
}

export function ChatInterface({ userId }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isPending, startTransition] = useTransition();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 加载初始问候
  useEffect(() => {
    let mounted = true;
    getGreeting(userId).then((greeting) => {
      if (mounted) {
        setMessages([
          {
            id: 'init',
            role: 'agent',
            content: greeting,
            timestamp: new Date(),
          },
        ]);
      }
    });
    return () => {
      mounted = false;
    };
  }, [userId]);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isPending) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    const currentInput = input;
    setInput('');

    startTransition(async () => {
      const response = await generateAgentResponse(userId, currentInput);
      const agentMsg: Message = {
        id: `agent-${Date.now()}`,
        role: 'agent',
        content: response.message,
        actions: response.actions,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, agentMsg]);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] max-h-[700px]">
      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'agent' && (
                <div className="w-8 h-8 rounded-full bg-sage-100 flex items-center justify-center flex-shrink-0 mr-2 mt-1">
                  <Sparkles className="w-4 h-4 text-sage-600" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-ember-500 text-white'
                    : 'bg-white border border-ink-200 text-ink-800'
                }`}
              >
                <div className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {msg.actions.map((action, i) => (
                      <a
                        key={i}
                        href={action.href}
                        className={`text-xs px-3 py-1.5 rounded-full transition-all ${
                          action.type === 'primary'
                            ? 'bg-ember-500 text-white hover:bg-ember-600'
                            : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
                        }`}
                      >
                        {action.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          {isPending && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="w-8 h-8 rounded-full bg-sage-100 flex items-center justify-center flex-shrink-0 mr-2">
                <Sparkles className="w-4 h-4 text-sage-600" />
              </div>
              <div className="bg-white border border-ink-200 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-ink-400 rounded-full animate-pulse" />
                  <span
                    className="w-2 h-2 bg-ink-400 rounded-full animate-pulse"
                    style={{ animationDelay: '0.2s' }}
                  />
                  <span
                    className="w-2 h-2 bg-ink-400 rounded-full animate-pulse"
                    style={{ animationDelay: '0.4s' }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* 输入区 */}
      <div className="border-t border-ink-200 bg-white pt-3 pb-2">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="说点什么...比如:我妈妈叫张丽,62岁"
            rows={1}
            className="flex-1 resize-none px-4 py-2.5 rounded-2xl border border-ink-200 bg-white focus:outline-none focus:border-ember-400 focus:ring-2 focus:ring-ember-100 text-sm max-h-32"
            style={{
              minHeight: '44px',
              height: 'auto',
            }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = Math.min(target.scrollHeight, 128) + 'px';
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isPending}
            className="btn-primary p-2.5 rounded-2xl flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-[10px] text-ink-400 mt-2 text-center">
          按 Enter 发送,Shift+Enter 换行 · 这是规则版agent,后续将接入 AI
        </p>
      </div>
    </div>
  );
}