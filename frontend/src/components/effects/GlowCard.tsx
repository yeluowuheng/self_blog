"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlowCardProps {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "article";
}

export function GlowCard({
  children,
  className,
  as = "div",
}: GlowCardProps) {
  const Component = motion[as];

  return (
    <Component
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl",
        "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]",
        "before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:bg-gradient-to-br before:from-violet-500/10 before:via-transparent before:to-cyan-500/10 before:opacity-0 before:transition-opacity before:duration-500 group-hover:before:opacity-100",
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-2xl after:ring-1 after:ring-inset after:ring-white/10 group-hover:after:ring-violet-400/30",
        className
      )}
    >
      {children}
    </Component>
  );
}
