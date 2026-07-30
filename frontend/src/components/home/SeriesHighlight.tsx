import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { GlowCard } from "@/components/effects/GlowCard";
import type { SeriesInfo } from "@/lib/series";

interface SeriesHighlightProps {
  seriesList: SeriesInfo[];
}

export function SeriesHighlight({ seriesList }: SeriesHighlightProps) {
  if (seriesList.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-5xl px-6 pb-20">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">系列连载</h2>
          <p className="mt-2 text-muted-foreground">同一主题的多篇文章，按顺序阅读更系统</p>
        </div>
        <Link
          href="/series"
          className="shrink-0 text-sm text-violet-400 transition hover:text-violet-300"
        >
          全部系列 →
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {seriesList.map((series) => (
          <Link key={series.slug} href={`/series/${series.slug}`} className="block">
            <GlowCard className="h-full transition hover:border-violet-500/30">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-2 text-sm text-violet-300">
                    <BookOpen className="h-4 w-4 shrink-0" />
                    系列 · {series.posts.length} 篇
                  </p>
                  <h3 className="mt-3 text-xl font-semibold">{series.name}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                    {series.posts[0]?.summary}
                  </p>
                  <p className="mt-4 text-sm text-muted-foreground">
                    从「{series.posts[0]?.title}」开始读
                  </p>
                </div>
                <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-violet-400" />
              </div>
            </GlowCard>
          </Link>
        ))}
      </div>
    </section>
  );
}
