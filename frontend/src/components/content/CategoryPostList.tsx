"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { PostCard } from "@/components/content/PostCard";
import { categories } from "@/config/categories";
import { filterPosts } from "@/lib/post-filter";
import { cn } from "@/lib/utils";
import type { PostCategory, PostMeta } from "@/types/post";

interface CategoryPostListProps {
  posts: PostMeta[];
  category: PostCategory;
  tags: string[];
}

export function CategoryPostList({ posts, category, tags }: CategoryPostListProps) {
  const [query, setQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const meta = categories[category];
  const filtered = useMemo(
    () => filterPosts(posts, query, selectedTags),
    [posts, query, selectedTags]
  );

  const hasFilter = query.trim().length > 0 || selectedTags.length > 0;

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function clearFilters() {
    setQuery("");
    setSelectedTags([]);
  }

  return (
    <div className="space-y-8">
      {/* 搜索栏 */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`在${meta.label}中搜索标题、摘要或标签...`}
            className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-11 pr-11 text-sm backdrop-blur-md outline-none transition placeholder:text-muted-foreground focus:border-violet-400/40 focus:ring-1 focus:ring-violet-400/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
              aria-label="清空搜索"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 标签筛选 */}
        {tags.length > 0 && (
          <div>
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">按标签筛选</p>
              {hasFilter && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs text-violet-400 transition hover:text-violet-300"
                >
                  清除全部
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs transition",
                      active
                        ? meta.badgeClass + " font-medium"
                        : "border-white/10 bg-white/5 text-muted-foreground hover:border-white/20 hover:text-foreground"
                    )}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {hasFilter && (
          <p className="text-sm text-muted-foreground">
            找到 <span className="font-medium text-foreground">{filtered.length}</span>{" "}
            篇内容
            {selectedTags.length > 0 && (
              <span> · 已选标签：{selectedTags.map((t) => `#${t}`).join("、")}</span>
            )}
          </p>
        )}
      </div>

      {/* 结果列表 */}
      {posts.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          还没有内容，第一篇马上就来。
        </p>
      ) : filtered.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((post, i) => (
            <PostCard key={post.slug} post={post} index={i} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center py-16 text-center">
          <Search className="mb-4 h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground">没有匹配的内容</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 text-sm text-violet-400 transition hover:text-violet-300"
          >
            清除筛选条件
          </button>
        </div>
      )}
    </div>
  );
}
