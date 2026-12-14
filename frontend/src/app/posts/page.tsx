import type { Metadata } from "next";
import Link from "next/link";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import { getAllPostsWithContent, getAllTags, getPostCounts } from "@/lib/posts";
import { getAllSeries } from "@/lib/series";

export const metadata: Metadata = {
  title: "全部文章",
  description: "生活、游戏、技术 — 所有已发布文章",
};

export const dynamic = "force-dynamic";

export default function PostsArchivePage() {
  const posts = getAllPostsWithContent();
  const tags = getAllTags();
  const counts = getPostCounts();
  const seriesList = getAllSeries();

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5">
        <AuroraBackground showOrbs={false} />
        <div className="relative mx-auto max-w-5xl px-6 py-16 md:py-20">
          <span className="text-4xl">📚</span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">全部文章</h1>
          <p className="mt-3 max-w-lg text-muted-foreground">
            共 {counts.total} 篇 · 生活 {counts.life} · 游戏 {counts.gaming} · 技术{" "}
            {counts.tech}
          </p>
          {seriesList.length > 0 && (
            <Link
              href="/series"
              className="mt-4 inline-flex items-center gap-1 text-sm text-violet-400 transition hover:text-violet-300"
            >
              📖 按系列阅读（{seriesList.length} 个系列）→
            </Link>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <GlobalSearch posts={posts} tags={tags} />
      </section>
    </>
  );
}
