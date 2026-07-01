import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { GradientText } from "@/components/effects/GradientText";
import { GlowCard } from "@/components/effects/GlowCard";
import { categoryList } from "@/config/categories";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "关于",
  description: siteConfig.bio,
};

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5">
        <AuroraBackground showOrbs={false} />
        <div className="relative mx-auto max-w-5xl px-6 py-16 md:py-20">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            关于 <GradientText as="span">{siteConfig.author}</GradientText>
          </h1>
          <p className="mt-4 max-w-lg text-muted-foreground">
            一个普通年轻人，在网上搭了个小窝。
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid gap-8 md:grid-cols-[240px_1fr]">
          <div className="flex flex-col items-center md:items-start">
            <div className="flex h-32 w-32 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-500 text-4xl font-bold text-white shadow-2xl shadow-violet-500/30">
              {siteConfig.author.charAt(0)}
            </div>
            <div className="mt-6 flex gap-3">
              <a
                href={siteConfig.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition hover:border-violet-400/40 hover:text-violet-400"
                aria-label="GitHub"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </a>
              <a
                href={siteConfig.links.email}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition hover:border-cyan-400/40 hover:text-cyan-400"
                aria-label="Email"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="space-y-6">
            <GlowCard>
              <h2 className="text-lg font-semibold">我是谁</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                {siteConfig.bio}
              </p>
            </GlowCard>

            <GlowCard>
              <h2 className="text-lg font-semibold">感兴趣的事</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {siteConfig.interests.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </GlowCard>

            <GlowCard>
              <h2 className="text-lg font-semibold">站点分区</h2>
              <div className="mt-4 space-y-3">
                {categoryList.map((cat) => (
                  <Link
                    key={cat.key}
                    href={cat.href}
                    className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 transition hover:border-white/15 hover:bg-white/5"
                  >
                    <span className="text-xl">{cat.emoji}</span>
                    <div>
                      <p className="font-medium">{cat.label}</p>
                      <p className="text-xs text-muted-foreground">{cat.description}</p>
                    </div>
                  </Link>
                ))}
              </div>
              <Link
                href="/guestbook"
                className="mt-4 inline-block text-sm text-violet-400 transition hover:text-violet-300"
              >
                去留言板打个招呼 →
              </Link>
            </GlowCard>
          </div>
        </div>
      </section>
    </>
  );
}
