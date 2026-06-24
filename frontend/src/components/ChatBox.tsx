'use client';
import { useEffect, useRef, useState } from 'react';
import { ChatMessage } from '@/types';
import { getSocket } from '@/lib/socket';
import clsx from 'clsx';

interface Props {
  messages: ChatMessage[];
  roomId?: number;
  currentUserId?: number;
}

export default function ChatBox({ messages, roomId, currentUserId }: Props) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const socket = getSocket();
    socket.emit('chat:send', { roomId: roomId ?? null, message: input.trim() });
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-slate-800 rounded-xl border border-slate-700">
      <div className="px-4 py-2 border-b border-slate-700 text-sm font-semibold text-slate-300">
        {roomId ? '💬 Chat de sala' : '🌐 Chat global'}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
        {messages.map((msg) => (
          <div key={msg.id} className={clsx('text-sm', msg.isSystem && 'text-slate-400 italic')}>
            {!msg.isSystem && (
              <span className={clsx('font-semibold mr-1', msg.userId === currentUserId ? 'text-green-400' : 'text-blue-400')}>
                {msg.username}:
              </span>
            )}
            <span className={msg.isSystem ? 'text-slate-400' : 'text-slate-200'}>
              {msg.message}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage} className="p-3 border-t border-slate-700 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe un mensaje..."
          maxLength={500}
          className="flex-1 bg-slate-700 text-white text-sm rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-green-500 placeholder-slate-400"
        />
        <button
          type="submit"
          className="bg-green-600 hover:bg-green-500 text-white text-sm px-3 py-2 rounded-lg transition-colors"
        >
          ➤
        </button>
      </form>
    </div>
  );
}
