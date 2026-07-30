import type { Metadata } from "next";
import Link from "next/link";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { CategoryPostList } from "@/components/content/CategoryPostList";
import { categories } from "@/config/categories";
import { getPostsByCategory, getTagsByCategory } from "@/lib/posts";
import { getSeriesByCategory } from "@/lib/series";
import type { PostCategory } from "@/types/post";

interface CategoryPageProps {
  category: PostCategory;
}

export function CategoryPage({ category }: CategoryPageProps) {
  const meta = categories[category];
  const posts = getPostsByCategory(category);
  const tags = getTagsByCategory(category);
  const categorySeries = getSeriesByCategory(category);

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5">
        <AuroraBackground showOrbs={false} />
        <div className="relative mx-auto max-w-5xl px-6 py-16 md:py-20">
          <span className="text-4xl">{meta.emoji}</span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            {meta.label}
          </h1>
          <p className="mt-3 max-w-lg text-muted-foreground">{meta.description}</p>
          {posts.length > 0 && (
            <p className="mt-4 text-sm text-muted-foreground">
              共 {posts.length} 篇 · {tags.length} 个标签
            </p>
          )}
          {category === "life" && (
            <Link
              href="/album"
              className="mt-4 inline-flex items-center gap-1 text-sm text-amber-400 transition hover:text-amber-300"
            >
              📷 查看生活相册 →
            </Link>
          )}
          {categorySeries.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {categorySeries.map((series) => (
                <Link
                  key={series.slug}
                  href={`/series/${series.slug}`}
                  className="inline-flex items-center gap-1 rounded-full border border-violet-500/25 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300 transition hover:border-violet-500/40 hover:bg-violet-500/15"
                >
                  📖 {series.name}（{series.posts.length} 篇）→
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <CategoryPostList posts={posts} category={category} tags={tags} />
      </section>
    </>
  );
}

export function createCategoryMetadata(category: PostCategory): Metadata {
  const meta = categories[category];
  return {
    title: meta.label,
    description: meta.description,
  };
}
