"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { GlowCard } from "@/components/effects/GlowCard";
import { categories, postCategories } from "@/config/categories";
import { getAdminToken, isAdminLoggedIn } from "@/lib/admin-auth";
import { formatDate, cn } from "@/lib/utils";
import type { PostCategory } from "@/types/post";

interface AdminPostSummary {
  slug: string;
  title: string;
  date: string;
  summary: string;
  category: string;
  tags: string[];
  cover?: string;
  series?: string;
  seriesOrder?: number;
  draft: boolean;
}

interface AdminPostDetail extends AdminPostSummary {
  content: string;
}

interface PostForm {
  slug: string;
  title: string;
  date: string;
  summary: string;
  category: PostCategory;
  tagsText: string;
  cover: string;
  series: string;
  seriesOrder: string;
  draft: boolean;
  content: string;
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none transition focus:border-violet-400/40 focus:ring-1 focus:ring-violet-400/20";

const emptyForm: PostForm = {
  slug: "",
  title: "",
  date: new Date().toISOString().slice(0, 10),
  summary: "",
  category: "life",
  tagsText: "",
  cover: "",
  series: "",
  seriesOrder: "",
  draft: false,
  content: "",
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

async function adminFetch(path: string, init?: RequestInit) {
  const token = getAdminToken();
  const response = await fetch(path, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  let json: { code?: number; message?: string; data?: unknown } = {};
  try {
    json = await response.json();
  } catch {
    throw new Error(`服务器响应异常（${response.status}）`);
  }

  if (response.status === 401) {
    throw new Error("登录已过期，请重新登录");
  }
  if (!response.ok || json.code !== 0) {
    throw new Error(json.message ?? "请求失败");
  }
  return json.data;
}

export function AdminPostEditor() {
  const router = useRouter();
  const [posts, setPosts] = useState<AdminPostSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<PostForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<AdminPostSummary | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isAdminLoggedIn()) {
      router.replace("/admin/login");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = (await adminFetch("/api/admin/posts")) as AdminPostSummary[];
      setPosts(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "加载失败";
      if (message.includes("登录")) router.replace("/admin/login");
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditingSlug(null);
    setForm(emptyForm);
    setSlugTouched(false);
    setFormError(null);
    setNotice(null);
    setFormOpen(true);
  }

  async function openEdit(slug: string) {
    setFormError(null);
    setNotice(null);
    try {
      const detail = (await adminFetch(`/api/admin/posts/${encodeURIComponent(slug)}`)) as AdminPostDetail;
      setEditingSlug(slug);
      setSlugTouched(true);
      setForm({
        slug: detail.slug,
        title: detail.title,
        date: detail.date,
        summary: detail.summary,
        category: (detail.category as PostCategory) ?? "life",
        tagsText: detail.tags.join(", "),
        cover: detail.cover ?? "",
        series: detail.series ?? "",
        seriesOrder: detail.seriesOrder != null ? String(detail.seriesOrder) : "",
        draft: detail.draft,
        content: detail.content,
      });
      setFormOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "打开文章失败");
    }
  }

  function closeForm() {
    setFormOpen(false);
    setEditingSlug(null);
    setForm(emptyForm);
    setFormError(null);
  }

  function updateTitle(title: string) {
    setForm((prev) => ({
      ...prev,
      title,
      slug: !slugTouched && !editingSlug ? slugify(title) : prev.slug,
    }));
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    setSaving(true);

    const payload = {
      slug: form.slug.trim(),
      title: form.title,
      date: form.date,
      summary: form.summary,
      category: form.category,
      tags: form.tagsText.split(/[,，]/).map((tag) => tag.trim()).filter(Boolean),
      cover: form.cover,
      series: form.series,
      seriesOrder: form.seriesOrder === "" ? undefined : Number(form.seriesOrder),
      draft: form.draft,
      content: form.content,
    };

    try {
      if (editingSlug) {
        await adminFetch(`/api/admin/posts/${encodeURIComponent(editingSlug)}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setNotice(`已保存「${form.title}」`);
      } else {
        await adminFetch("/api/admin/posts", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice(`已创建「${form.title}」`);
      }
      closeForm();
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await adminFetch(`/api/admin/posts/${encodeURIComponent(pendingDelete.slug)}`, {
        method: "DELETE",
      });
      setNotice(`已删除「${pendingDelete.title}」`);
      setPendingDelete(null);
      await load();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "删除失败");
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">文章管理</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            共 {posts.length} 篇 · 保存后前台立即生效，无需重新部署
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500"
        >
          <Plus className="h-4 w-4" />
          新建文章
        </button>
      </div>

      {notice && (
        <p className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {notice}
        </p>
      )}
      {error && (
        <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {formOpen && (
        <GlowCard as="div">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{editingSlug ? "编辑文章" : "新建文章"}</h2>
            <button type="button" onClick={closeForm} aria-label="关闭">
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">标题 *</label>
                <input
                  className={inputClass}
                  value={form.title}
                  onChange={(event) => updateTitle(event.target.value)}
                  placeholder="文章标题"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">
                  URL 标识 *{editingSlug && "（创建后不可修改）"}
                </label>
                <input
                  className={cn(inputClass, editingSlug && "opacity-60")}
                  value={form.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setForm({ ...form, slug: event.target.value });
                  }}
                  placeholder="my-first-post"
                  readOnly={Boolean(editingSlug)}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">日期 *</label>
                <input
                  type="date"
                  className={inputClass}
                  value={form.date}
                  onChange={(event) => setForm({ ...form, date: event.target.value })}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">分区 *</label>
                <select
                  className={inputClass}
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value as PostCategory })}
                >
                  {postCategories.map((key) => (
                    <option key={key} value={key} className="bg-slate-900">
                      {categories[key].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">标签（逗号分隔）</label>
                <input
                  className={inputClass}
                  value={form.tagsText}
                  onChange={(event) => setForm({ ...form, tagsText: event.target.value })}
                  placeholder="Next.js, 前端"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm text-muted-foreground">摘要 *</label>
              <textarea
                className={cn(inputClass, "min-h-[70px] resize-y")}
                value={form.summary}
                onChange={(event) => setForm({ ...form, summary: event.target.value })}
                placeholder="列表和分享卡片上显示的简介"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm text-muted-foreground">封面图</label>
              <ImageUploadField
                value={form.cover}
                onChange={(cover) => setForm({ ...form, cover })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">系列（可选）</label>
                <input
                  className={inputClass}
                  value={form.series}
                  onChange={(event) => setForm({ ...form, series: event.target.value })}
                  placeholder="建站日记"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">系列内排序</label>
                <input
                  type="number"
                  className={inputClass}
                  value={form.seriesOrder}
                  onChange={(event) => setForm({ ...form, seriesOrder: event.target.value })}
                  placeholder="1"
                />
              </div>
              <label className="flex items-end gap-2 pb-3 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={form.draft}
                  onChange={(event) => setForm({ ...form, draft: event.target.checked })}
                  className="h-4 w-4 rounded border-white/20 bg-white/5"
                />
                存为草稿（前台不展示）
              </label>
            </div>

            <div>
              <label className="mb-1.5 block text-sm text-muted-foreground">
                正文 *（Markdown / MDX，支持 ## 标题、图片、代码块）
              </label>
              <textarea
                className={cn(inputClass, "min-h-[420px] resize-y font-mono text-[13px] leading-relaxed")}
                value={form.content}
                onChange={(event) => setForm({ ...form, content: event.target.value })}
                placeholder={"## 小标题\n\n正文段落…\n\n![图片](/uploads/xxx.png)"}
                required
              />
            </div>

            {formError && <p className="text-sm text-red-400">{formError}</p>}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm transition hover:bg-white/5"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? "保存中..." : "保存"}
              </button>
            </div>
          </form>
        </GlowCard>
      )}

      {loading ? (
        <p className="text-muted-foreground">加载中...</p>
      ) : posts.length === 0 ? (
        <GlowCard>
          <p className="text-muted-foreground">还没有文章，点「新建文章」开始写</p>
        </GlowCard>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <GlowCard
              key={post.slug}
              as="article"
              className="flex flex-col gap-3 !p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-medium">{post.title}</h3>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-muted-foreground">
                    {categories[(post.category as PostCategory) ?? "life"]?.label ?? post.category}
                  </span>
                  {post.draft && (
                    <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs text-amber-300">
                      草稿
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  /posts/{post.slug} · {formatDate(post.date)}
                  {post.series ? ` · 系列：${post.series}` : ""}
                  {post.tags.length > 0 ? ` · ${post.tags.join(" / ")}` : ""}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <Link
                  href={`/posts/${post.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-sm transition hover:bg-white/5"
                >
                  <ExternalLink className="h-4 w-4" />
                  查看
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(post.slug)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-sm transition hover:bg-white/5"
                >
                  <Pencil className="h-4 w-4" />
                  编辑
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError(null);
                    setPendingDelete(post);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/25 px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                  删除
                </button>
              </div>
            </GlowCard>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="删除文章"
        description={
          pendingDelete
            ? `确定删除「${pendingDelete.title}」吗？MDX 文件会被删除，前台立即下线，此操作不可恢复。`
            : undefined
        }
        busy={deleteBusy}
        error={deleteError}
        onCancel={() => {
          if (!deleteBusy) setPendingDelete(null);
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
