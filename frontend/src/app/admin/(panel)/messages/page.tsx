import type { Metadata } from "next";
import { AdminMessagePanel } from "@/components/admin/AdminMessagePanel";

export const metadata: Metadata = {
  title: "留言管理",
  robots: { index: false, follow: false },
};

export default function AdminMessagesPage() {
  return (
    <>
      <h1 className="mb-2 text-2xl font-bold">留言管理</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        增删改查留言，仅「已通过」的留言会展示在公开留言板
      </p>
      <AdminMessagePanel />
    </>
  );
}
