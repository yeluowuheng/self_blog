import Link from "next/link";
import { PostCard } from "@/components/content/PostCard";
import type { PostMeta } from "@/types/post";

interface RelatedPostsProps {
  posts: PostMeta[];
}

export function RelatedPosts({ posts }: RelatedPostsProps) {
  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 border-t border-white/5 pt-12">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight md:text-2xl">相关推荐</h2>
          <p className="mt-2 text-sm text-muted-foreground">同分类或相似标签的文章</p>
        </div>
        <Link
          href="/posts"
          className="shrink-0 text-sm text-violet-400 transition hover:text-violet-300"
        >
          全部文章 →
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, index) => (
          <PostCard key={post.slug} post={post} index={index} variant="compact" />
        ))}
      </div>
    </section>
  );
}
