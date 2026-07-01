import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getPostCounts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "管理概览",
  robots: { index: false, follow: false },
};

export default function AdminHomePage() {
  const postCounts = getPostCounts();

  return (
    <>
      <h1 className="mb-2 text-2xl font-bold">概览</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        内容在 MDX 文件，留言与浏览量在此查看
      </p>
      <AdminDashboard postCounts={postCounts} />
    </>
  );
}
