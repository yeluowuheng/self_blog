"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";
import { fetchMessages } from "@/lib/api/messages";
import type { MessageItem } from "@/types/api";
import { GlowCard } from "@/components/effects/GlowCard";
import { formatDate } from "@/lib/utils";

export function MessageList() {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMessages(1, 30);
      setMessages(data.records);
    } catch {
      setError("留言加载失败，请确认后端服务已启动");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <p className="text-center text-muted-foreground">加载留言中...</p>;
  }

  if (error) {
    return <p className="text-center text-red-400">{error}</p>;
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center py-12 text-muted-foreground">
        <MessageSquare className="mb-3 h-10 w-10 opacity-40" />
        <p>还没有留言，来做第一个吧</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((msg, i) => (
        <GlowCard key={msg.id} as="article" className="!p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-medium">{msg.nickname}</p>
              <time className="text-xs text-muted-foreground">
                {formatDate(msg.createdAt)}
              </time>
            </div>
          </div>
          <p className="mt-3 whitespace-pre-wrap leading-relaxed text-muted-foreground">
            {msg.content}
          </p>
        </GlowCard>
      ))}
    </div>
  );
}
