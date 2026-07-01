"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Check, Upload, ImageIcon } from "lucide-react";
import { getAdminToken, isAdminLoggedIn } from "@/lib/admin-auth";
import { GlowCard } from "@/components/effects/GlowCard";
import { cn } from "@/lib/utils";

interface UploadResult {
  url: string;
  filename: string;
}

const ACCEPT = "image/jpeg,image/png,image/gif,image/webp";

export function AdminUploadPanel() {
  const router = useRouter();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<UploadResult[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  const uploadFile = useCallback(
    async (file: File) => {
      if (!isAdminLoggedIn()) {
        router.replace("/admin/login");
        return;
      }

      setUploading(true);
      setError(null);

      try {
        const form = new FormData();
        form.append("file", file);

        const token = getAdminToken();
        const response = await fetch("/api/admin/upload", {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: form,
        });

        const text = await response.text();
        let json: { code?: number; message?: string; data?: UploadResult } = {};
        try {
          json = text ? JSON.parse(text) : {};
        } catch {
          throw new Error(`服务器响应异常（${response.status}）`);
        }

        if (!response.ok || json.code !== 0 || !json.data) {
          throw new Error(json.message ?? "上传失败");
        }

        setResults((prev) => [json.data!, ...prev]);
      } catch (err) {
        if (err instanceof TypeError && err.message === "Failed to fetch") {
          setError("无法连接上传接口，请确认前端 dev 已重启（npm run dev）");
        } else {
          setError(err instanceof Error ? err.message : "上传失败");
        }
      } finally {
        setUploading(false);
      }
    },
    [router]
  );

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    for (const file of Array.from(files)) {
      await uploadFile(file);
    }
  }

  async function copyMarkdown(url: string) {
    const snippet = `![图片描述](${url})`;
    await navigator.clipboard.writeText(snippet);
    setCopied(url);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div
        className={cn(
          "rounded-2xl border border-dashed border-white/10 bg-white/5 p-8 backdrop-blur-xl transition",
          dragging && "border-violet-400/40 bg-violet-500/5"
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        <label className="flex cursor-pointer flex-col items-center gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
            {uploading ? (
              <Upload className="h-6 w-6 animate-pulse" />
            ) : (
              <ImageIcon className="h-6 w-6" />
            )}
          </div>
          <div>
            <p className="font-medium">拖拽图片到此处，或点击选择</p>
            <p className="mt-1 text-sm text-muted-foreground">
              JPG / PNG / GIF / WebP，单张最大 5MB
            </p>
          </div>
          <input
            type="file"
            accept={ACCEPT}
            multiple
            className="hidden"
            disabled={uploading}
            onChange={(e) => handleFiles(e.target.files)}
          />
        </label>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {results.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-medium text-muted-foreground">已上传</h2>
          {results.map((item) => (
            <GlowCard key={item.url} as="div" className="!p-4">
              <div className="flex flex-wrap items-start gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={item.filename}
                  className="h-24 w-24 rounded-xl border border-white/10 object-cover"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="truncate font-mono text-sm">{item.url}</p>
                  <code className="block truncate rounded-lg bg-white/5 px-3 py-2 text-xs text-muted-foreground">
                    ![图片描述]({item.url})
                  </code>
                  <button
                    type="button"
                    onClick={() => copyMarkdown(item.url)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs transition hover:bg-white/10"
                  >
                    {copied === item.url ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        已复制
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        复制 Markdown
                      </>
                    )}
                  </button>
                </div>
              </div>
            </GlowCard>
          ))}
        </div>
      )}

      <GlowCard as="div" className="!p-5 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">使用说明</p>
        <ul className="mt-3 list-inside list-disc space-y-1.5">
          <li>图片保存在 <code className="rounded bg-white/5 px-1">public/uploads/</code></li>
          <li>复制 Markdown 后粘贴到任意分区 MDX 正文（life / gaming / tech）</li>
          <li>
            列表封面用 frontmatter 的{" "}
            <code className="rounded bg-white/5 px-1">cover</code>，正文插图用{" "}
            <code className="rounded bg-white/5 px-1">/uploads/</code> 路径
          </li>
        </ul>
      </GlowCard>
    </div>
  );
}
