"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, Clock } from "lucide-react";
import { getPostUrl } from "@/config/categories";
import type { PostMeta } from "@/types/post";
import { formatDate, cn } from "@/lib/utils";
import { GlowCard } from "@/components/effects/GlowCard";
import { CategoryBadge } from "./CategoryBadge";

interface PostCardProps {
  post: PostMeta;
  index?: number;
  variant?: "default" | "compact";
}

export function PostCard({ post, index = 0, variant = "default" }: PostCardProps) {
  const hasCover = Boolean(post.cover);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
    >
      <Link href={getPostUrl(post.slug)} className="block">
        <GlowCard as="article" className="h-full overflow-hidden p-0">
          {hasCover && variant === "default" && (
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <Image
                src={post.cover!}
                alt=""
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3">
                <CategoryBadge category={post.category} />
              </div>
            </div>
          )}

          <div className={cn(hasCover && variant === "default" ? "p-5 pt-4" : "p-6")}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {(!hasCover || variant === "compact") && (
                    <CategoryBadge category={post.category} />
                  )}
                  {post.series && (
                    <span className="rounded-full border border-violet-500/25 bg-violet-500/10 px-2.5 py-0.5 text-xs text-violet-300">
                      📖 {post.series}
                      {post.seriesOrder ? ` · ${post.seriesOrder}` : ""}
                    </span>
                  )}
                  <time className="text-xs text-muted-foreground">
                    {formatDate(post.date)}
                  </time>
                </div>
                <h3 className="mt-2 text-lg font-semibold tracking-tight transition-colors group-hover:text-violet-300">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {post.summary}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {post.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                  <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {post.readingTime}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-400" />
            </div>
          </div>
        </GlowCard>
      </Link>
    </motion.div>
  );
}
