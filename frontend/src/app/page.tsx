import Link from "next/link";
import { HeroSection } from "@/components/home/HeroSection";
import { CategoryNavCards } from "@/components/home/CategoryNavCards";
import { SeriesHighlight } from "@/components/home/SeriesHighlight";
import { PostCard } from "@/components/content/PostCard";
import { getAllPosts, getPostCounts } from "@/lib/posts";
import { getAllSeries } from "@/lib/series";

// 文章内容在运行时从 content 卷读取，后台改完立即可见
export const dynamic = "force-dynamic";

export default function HomePage() {
  const counts = getPostCounts();
  const recentPosts = getAllPosts().slice(0, 6);
  const seriesList = getAllSeries();

  return (
    <>
      <HeroSection counts={counts} />

      <section className="mx-auto max-w-5xl px-6 py-20">
        <div className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            逛逛我的小站
          </h2>
          <p className="mt-2 text-muted-foreground">
            不只有代码，也有生活和游戏
          </p>
        </div>
        <CategoryNavCards />
      </section>

      <SeriesHighlight seriesList={seriesList} />

      {recentPosts.length > 0 && (
        <section className="mx-auto max-w-5xl px-6 pb-20">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
                最近更新
              </h2>
              <p className="mt-2 text-muted-foreground">生活、游戏、技术混在一起</p>
            </div>
            <Link
              href="/posts"
              className="text-sm text-violet-400 transition hover:text-violet-300"
            >
              全部文章 →
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {recentPosts.map((post, i) => (
              <PostCard key={post.slug} post={post} index={i} />
            ))}
          </div>
        </section>
      )}

      <section className="border-t border-white/5 bg-white/[0.02] py-16">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <p className="text-muted-foreground">想更了解我？</p>
          <Link
            href="/about"
            className="mt-4 inline-block text-violet-400 transition hover:text-violet-300"
          >
            去看看关于页 →
          </Link>
        </div>
      </section>
    </>
  );
}
