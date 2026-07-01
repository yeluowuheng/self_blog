"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { GradientText } from "@/components/effects/GradientText";
import { siteConfig } from "@/config/site";

interface HeroSectionProps {
  counts: { life: number; gaming: number; tech: number };
}

export function HeroSection({ counts }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/5">
      <AuroraBackground />
      <div className="relative mx-auto max-w-5xl px-6 pb-24 pt-20 md:pb-32 md:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300">
            <Sparkles className="h-3.5 w-3.5" />
            {siteConfig.tagline}
          </div>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-6xl md:leading-[1.1]">
            嗨，这里是{" "}
            <GradientText as="span">{siteConfig.author}</GradientText>
            <span className="block text-2xl font-medium text-muted-foreground md:mt-2 md:text-3xl">
              的小站
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
            {siteConfig.description}
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/life"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-amber-500/20 transition hover:brightness-110"
            >
              生活日常
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link
              href="/gaming"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
            >
              游戏日常
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium backdrop-blur-md transition hover:border-violet-400/30 hover:bg-white/10"
            >
              认识我
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-16 grid grid-cols-3 gap-4"
        >
          {[
            { label: "生活", value: counts.life, emoji: "☕" },
            { label: "游戏", value: counts.gaming, emoji: "🎮" },
            { label: "技术", value: counts.tech, emoji: "💻" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md"
            >
              <span className="text-xl">{item.emoji}</span>
              <p className="mt-2 text-2xl font-bold">{item.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{item.label}记录</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
