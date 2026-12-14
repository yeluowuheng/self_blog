import type { Metadata } from "next";
import { AdminPostEditor } from "@/components/admin/AdminPostEditor";

export const metadata: Metadata = {
  title: "文章管理",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminPostsPage() {
  return <AdminPostEditor />;
}
