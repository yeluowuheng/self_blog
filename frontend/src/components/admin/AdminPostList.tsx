"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { fetchAdminViews } from "@/lib/api/admin";
import { categories, postCategories } from "@/config/categories";
import { GlowCard } from "@/components/effects/GlowCard";
import { formatDate, cn } from "@/lib/utils";
import type { PostMeta, PostCategory } from "@/types/post";
import { ApiError } from "@/types/api";

type FilterCategory = PostCategory | "ALL";

interface AdminPostListProps {
  posts: PostMeta[];
}

export function AdminPostList({ posts }: AdminPostListProps) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category");
  const [filter, setFilter] = useState<FilterCategory>(() => {
    if (initialCategory === "life" || initialCategory === "gaming" || initialCategory === "tech") {
      return initialCategory;
    }
    return "ALL";
  });
  const [views, setViews] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAdminViews()
      .then((list) => {
        const map: Record<string, number> = {};
        for (const item of list) {
          map[item.slug] = item.viewCount;
        }
        setViews(map);
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : "浏览量加载失败");
      });
  }, []);

  const filtered = useMemo(
    () => (filter === "ALL" ? posts : posts.filter((p) => p.category === filter)),
    [posts, filter]
  );

  const filters: { key: FilterCategory; label: string }[] = [
    { key: "ALL", label: "全部" },
    ...postCategories.map((c) => ({ key: c, label: categories[c].label })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm transition",
              filter === item.key
                ? "border-violet-400/40 bg-violet-500/15 text-violet-200"
                : "border-white/10 bg-white/5 text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {filtered.length === 0 && (
        <p className="py-12 text-center text-sm text-muted-foreground">该分区暂无文章</p>
      )}

      <div className="space-y-4">
        {filtered.map((post) => (
          <GlowCard key={post.slug} as="article" className="!p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-medium">{post.title}</h2>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-xs",
                      categories[post.category].badgeClass
                    )}
                  >
                    {categories[post.category].label}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {post.summary}
                </p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                  <time>{formatDate(post.date)}</time>
                  <span>{post.readingTime}</span>
                  <span>浏览 {views[post.slug] ?? 0}</span>
                  <span className="font-mono">{post.slug}.mdx</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/posts/${post.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-muted-foreground transition hover:text-foreground"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  预览
                </Link>
                <Link
                  href="/admin/upload"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-muted-foreground transition hover:text-foreground"
                >
                  上传配图
                </Link>
              </div>
            </div>

            <p className="mt-3 text-xs text-muted-foreground">
              封面：<code className="rounded bg-white/5 px-1 py-0.5">cover</code> ·
              正文插图：{" "}
              <code className="rounded bg-white/5 px-1 py-0.5">
                ![说明](/uploads/文件名.jpg)
              </code>
            </p>
          </GlowCard>
        ))}
      </div>
    </div>
  );
}
