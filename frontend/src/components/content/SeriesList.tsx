"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { CategoryBadge } from "@/components/content/CategoryBadge";
import { GlowCard } from "@/components/effects/GlowCard";
import { getPostUrl } from "@/config/categories";
import { formatDate } from "@/lib/utils";
import type { SeriesInfo } from "@/lib/series";

interface SeriesListProps {
  seriesList: SeriesInfo[];
}

export function SeriesList({ seriesList }: SeriesListProps) {
  if (seriesList.length === 0) {
    return (
      <p className="py-12 text-center text-muted-foreground">还没有系列文章，可以在 MDX 里加 series 字段</p>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {seriesList.map((series, index) => (
        <motion.div
          key={series.slug}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: index * 0.06 }}
        >
          <Link href={`/series/${series.slug}`} className="block h-full">
            <GlowCard className="flex h-full flex-col">
              <div className="inline-flex items-center gap-2 text-violet-300">
                <BookOpen className="h-4 w-4" />
                <span className="text-sm">系列</span>
              </div>
              <h2 className="mt-3 text-xl font-semibold">{series.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">共 {series.posts.length} 篇文章</p>
              <ul className="mt-5 space-y-3 border-t border-white/10 pt-5">
                {series.posts.slice(0, 3).map((post) => (
                  <li key={post.slug} className="text-sm">
                    <span className="text-muted-foreground">
                      {post.seriesOrder ? `${post.seriesOrder}. ` : ""}
                    </span>
                    {post.title}
                  </li>
                ))}
              </ul>
            </GlowCard>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}

interface SeriesDetailProps {
  series: SeriesInfo;
}

export function SeriesDetail({ series }: SeriesDetailProps) {
  return (
    <div className="space-y-4">
      {series.posts.map((post, index) => (
        <motion.div
          key={post.slug}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, delay: index * 0.05 }}
        >
          <Link href={getPostUrl(post.slug)} className="block">
            <GlowCard className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-violet-500/25 bg-violet-500/10 px-2.5 py-0.5 text-xs text-violet-300">
                    {post.seriesOrder ?? index + 1}
                  </span>
                  <CategoryBadge category={post.category} />
                  <time className="text-xs text-muted-foreground">{formatDate(post.date)}</time>
                </div>
                <h2 className="mt-3 text-lg font-semibold transition hover:text-violet-300">
                  {post.title}
                </h2>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{post.summary}</p>
              </div>
            </GlowCard>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
