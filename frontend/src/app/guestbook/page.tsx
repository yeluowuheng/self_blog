import type { Metadata } from "next";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { GuestbookSection } from "@/components/guestbook/GuestbookSection";

export const metadata: Metadata = {
  title: "留言板",
  description: "在这里留下你想说的话",
};

export default function GuestbookPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5">
        <AuroraBackground showOrbs={false} />
        <div className="relative mx-auto max-w-5xl px-6 py-16 md:py-20">
          <span className="text-4xl">💬</span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            留言板
          </h1>
          <p className="mt-3 max-w-lg text-muted-foreground">
            路过的话打个招呼吧，生活、游戏、技术相关都可以聊。
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <GuestbookSection />
      </section>
    </>
  );
}
