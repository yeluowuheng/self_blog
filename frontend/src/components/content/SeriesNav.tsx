import Link from "next/link";
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { getPostUrl } from "@/config/categories";
import type { PostMeta } from "@/types/post";

interface SeriesNavProps {
  name: string;
  slug: string;
  current: number;
  total: number;
  prev: PostMeta | null;
  next: PostMeta | null;
}

export function SeriesNav({ name, slug, current, total, prev, next }: SeriesNavProps) {
  return (
    <section className="mb-10 rounded-2xl border border-violet-500/20 bg-violet-500/5 p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-sm text-violet-300">
            <BookOpen className="h-4 w-4" />
            系列文章
          </p>
          <Link
            href={`/series/${slug}`}
            className="mt-2 block text-lg font-semibold transition hover:text-violet-300"
          >
            {name}
          </Link>
          <p className="mt-1 text-sm text-muted-foreground">
            第 {current} / {total} 篇
          </p>
        </div>
        <Link
          href={`/series/${slug}`}
          className="text-sm text-violet-400 transition hover:text-violet-300"
        >
          查看系列全部 →
        </Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link
            href={getPostUrl(prev.slug)}
            className="group rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-white/20"
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <ChevronLeft className="h-3.5 w-3.5" />
              上一篇
            </span>
            <p className="mt-2 text-sm font-medium transition group-hover:text-violet-300">
              {prev.title}
            </p>
          </Link>
        ) : (
          <div />
        )}

        {next ? (
          <Link
            href={getPostUrl(next.slug)}
            className="group rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-white/20 sm:text-right"
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground sm:float-right">
              下一篇
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
            <p className="mt-2 clear-both text-sm font-medium transition group-hover:text-violet-300">
              {next.title}
            </p>
          </Link>
        ) : null}
      </div>
    </section>
  );
}
