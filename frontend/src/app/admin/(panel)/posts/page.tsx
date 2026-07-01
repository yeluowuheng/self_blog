import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPostList } from "@/components/admin/AdminPostList";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "文章列表",
  robots: { index: false, follow: false },
};

export default function AdminPostsPage() {
  const posts = getAllPosts();

  return (
    <>
      <h1 className="mb-2 text-2xl font-bold">文章列表</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        只读展示，编辑请修改{" "}
        <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs">
          content/posts/*.mdx
        </code>
        。生活、游戏、技术三个分区格式相同，通过{" "}
        <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs">category</code>{" "}
        区分。
      </p>
      <Suspense fallback={<p className="text-sm text-muted-foreground">加载中...</p>}>
        <AdminPostList posts={posts} />
      </Suspense>
    </>
  );
}
