"use client";

import { GlowCard } from "@/components/effects/GlowCard";
import { MessageForm } from "./MessageForm";
import { MessageList } from "./MessageList";

export function GuestbookSection() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
      <GlowCard>
        <h2 className="text-lg font-semibold">写留言</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          无需登录，审核通过后展示
        </p>
        <div className="mt-6">
          <MessageForm />
        </div>
      </GlowCard>

      <div>
        <h2 className="mb-6 text-lg font-semibold">大家说了什么</h2>
        <MessageList />
      </div>
    </div>
  );
}
