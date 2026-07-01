import type { Metadata } from "next";
import { AdminUploadPanel } from "@/components/admin/AdminUploadPanel";

export const metadata: Metadata = {
  title: "图片上传",
  robots: { index: false, follow: false },
};

export default function AdminUploadPage() {
  return (
    <>
      <h1 className="mb-2 text-2xl font-bold">图片上传</h1>
      <p className="mb-8 text-sm text-muted-foreground">
        上传文章配图（生活 / 游戏 / 技术通用），复制 Markdown 插入 MDX 正文
      </p>
      <AdminUploadPanel />
    </>
  );
}
