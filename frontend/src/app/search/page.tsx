import type { Metadata } from "next";
import { AuroraBackground } from "@/components/effects/AuroraBackground";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import { getAllPosts, getAllTags } from "@/lib/posts";

export const metadata: Metadata = {
  title: "搜索",
  description: "搜索全站文章",
};

export default function SearchPage() {
  const posts = getAllPosts();
  const tags = getAllTags();

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5">
        <AuroraBackground showOrbs={false} />
        <div className="relative mx-auto max-w-5xl px-6 py-16 md:py-20">
          <span className="text-4xl">🔍</span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">搜索</h1>
          <p className="mt-3 max-w-lg text-muted-foreground">
            在生活、游戏、技术三个分区中查找文章。
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <GlobalSearch posts={posts} tags={tags} />
      </section>
    </>
  );
}
