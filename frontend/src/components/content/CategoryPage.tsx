import type { Metadata } from "next";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { CategoryPostList } from "@/components/content/CategoryPostList";
import { categories } from "@/config/categories";
import { getPostsByCategory, getTagsByCategory } from "@/lib/posts";
import type { PostCategory } from "@/types/post";

interface CategoryPageProps {
  category: PostCategory;
}

export function CategoryPage({ category }: CategoryPageProps) {
  const meta = categories[category];
  const posts = getPostsByCategory(category);
  const tags = getTagsByCategory(category);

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
