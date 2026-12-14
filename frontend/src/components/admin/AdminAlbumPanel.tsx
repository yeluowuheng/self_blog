"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  createAdminAlbum,
  deleteAdminAlbum,
  fetchAdminAlbum,
  fetchAdminAlbums,
  updateAdminAlbum,
} from "@/lib/api/admin";
import { isAdminLoggedIn } from "@/lib/admin-auth";
import type { AdminAlbumInput, AlbumItem, AlbumPhotoInput } from "@/types/api";
import { ApiError } from "@/types/api";
import { GlowCard } from "@/components/effects/GlowCard";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { purgeUnusedImages } from "@/lib/api/upload";
import { formatDate } from "@/lib/utils";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none transition focus:border-violet-400/40 focus:ring-1 focus:ring-violet-400/20";

const emptyForm: AdminAlbumInput = {
  title: "",
  description: "",
  coverUrl: "",
  location: "",
  takenAt: "",
  sortOrder: 0,
  photos: [],
};

function emptyPhoto(): AlbumPhotoInput {
  return { imageUrl: "", caption: "", sortOrder: 0 };
}

export function AdminAlbumPanel() {
  const router = useRouter();
  const [albums, setAlbums] = useState<AlbumItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AdminAlbumInput>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AlbumItem | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingPhotoRemoval, setPendingPhotoRemoval] = useState<number | null>(null);

  const load = useCallback(async () => {
    if (!isAdminLoggedIn()) {
      router.replace("/admin/login");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminAlbums(1, 50);
      setAlbums(data.records);
      setTotal(data.total);
    } catch (err) {
      if (err instanceof ApiError && err.code === 401) {
        router.replace("/admin/login");
        return;
      }
      setError("加载失败，请确认后端已启动");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditingId(null);
    setForm({ ...emptyForm, photos: [emptyPhoto()] });
    setFormError(null);
    setFormOpen(true);
  }

  async function openEdit(id: number) {
    setFormError(null);
    setActionId(id);
    try {
      const album = await fetchAdminAlbum(id);
      setEditingId(id);
      setForm({
        title: album.title,
        description: album.description ?? "",
        coverUrl: album.coverUrl,
        location: album.location ?? "",
        takenAt: album.takenAt ?? "",
        sortOrder: album.sortOrder,
        photos:
          album.photos.length > 0
            ? album.photos.map((p) => ({
                imageUrl: p.imageUrl,
                caption: p.caption ?? "",
                sortOrder: p.sortOrder,
              }))
            : [emptyPhoto()],
      });
      setFormOpen(true);
    } catch {
      setFormError("加载相册详情失败");
    } finally {
      setActionId(null);
    }
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setFormError(null);
  }

  function updatePhoto(index: number, field: keyof AlbumPhotoInput, value: string | number) {
    setForm((prev) => {
      const photos = [...(prev.photos ?? [])];
      photos[index] = { ...photos[index], [field]: value };
      return { ...prev, photos };
    });
  }

  function addPhoto() {
    setForm((prev) => ({
      ...prev,
      photos: [...(prev.photos ?? []), emptyPhoto()],
    }));
  }

  function removePhoto(index: number) {
    setPendingPhotoRemoval(index);
  }

  function confirmRemovePhoto() {
    if (pendingPhotoRemoval === null) return;
    const index = pendingPhotoRemoval;
    setForm((prev) => ({
      ...prev,
      photos: (prev.photos ?? []).filter((_, i) => i !== index),
    }));
    setPendingPhotoRemoval(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    const payload: AdminAlbumInput = {
      ...form,
      description: form.description || undefined,
      location: form.location || undefined,
      takenAt: form.takenAt || undefined,
      photos: (form.photos ?? []).filter((p) => p.imageUrl.trim()),
    };

    try {
      if (editingId) {
        await updateAdminAlbum(editingId, payload);
      } else {
        await createAdminAlbum(payload);
      }
      closeForm();
      await load();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  function handleDelete(album: AlbumItem) {
    setDeleteError(null);
    setPendingDelete(album);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      const detail = await fetchAdminAlbum(id).catch(() => null);
      await deleteAdminAlbum(id);
      setPendingDelete(null);
      await load();

      // 数据库记录删干净后，再清理不再被引用的图片文件
      if (detail) {
        const urls = [detail.coverUrl, ...detail.photos.map((p) => p.imageUrl)].filter(
          (url): url is string => Boolean(url && url.startsWith("/uploads/"))
        );
        if (urls.length > 0) {
          await purgeUnusedImages(urls).catch(() => undefined);
        }
      }
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : "删除失败");
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">相册管理</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            共 {total} 个相册 · 图片地址可先在「图片上传」获取
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500"
        >
          <Plus className="h-4 w-4" />
          新建相册
        </button>
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-muted-foreground">加载中...</p>
      ) : albums.length === 0 ? (
        <GlowCard>
          <p className="text-muted-foreground">还没有相册，点击「新建相册」开始添加</p>
        </GlowCard>
      ) : (
        <div className="space-y-4">
          {albums.map((album) => (
            <GlowCard key={album.id} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="font-semibold">{album.title}</h3>
                {album.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{album.description}</p>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                  {album.photoCount} 张照片
                  {album.takenAt && ` · ${formatDate(album.takenAt)}`}
                  {album.location && ` · ${album.location}`}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(album.id)}
                  disabled={actionId === album.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-sm transition hover:bg-white/5"
                >
                  <Pencil className="h-4 w-4" />
                  编辑
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(album)}
                  disabled={actionId === album.id}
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

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 pt-16">
          <GlowCard className="w-full max-w-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{editingId ? "编辑相册" : "新建相册"}</h2>
              <button type="button" onClick={closeForm} aria-label="关闭">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">标题 *</label>
                <input
                  className={inputClass}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">描述</label>
                <textarea
                  className={inputClass + " min-h-[80px] resize-y"}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">封面地址 *</label>
                <ImageUploadField
                  value={form.coverUrl}
                  onChange={(coverUrl) => setForm({ ...form, coverUrl })}
                  placeholder="/uploads/xxx.jpg"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm text-muted-foreground">地点</label>
                  <input
                    className={inputClass}
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm text-muted-foreground">拍摄日期</label>
                  <input
                    type="date"
                    className={inputClass}
                    value={form.takenAt}
                    onChange={(e) => setForm({ ...form, takenAt: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-muted-foreground">排序（越大越靠前）</label>
                <input
                  type="number"
                  className={inputClass}
                  value={form.sortOrder ?? 0}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                />
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm text-muted-foreground">照片列表</label>
                  <button
                    type="button"
                    onClick={addPhoto}
                    className="inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    添加照片
                  </button>
                </div>
                <div className="space-y-3">
                  {(form.photos ?? []).map((photo, index) => (
                    <div key={index} className="rounded-xl border border-white/10 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">照片 {index + 1}</span>
                        {(form.photos?.length ?? 0) > 1 && (
                          <button
                            type="button"
                            onClick={() => removePhoto(index)}
                            className="text-xs text-red-400 hover:text-red-300"
                          >
                            移除
                          </button>
                        )}
                      </div>
                      <ImageUploadField
                        className="mb-2"
                        value={photo.imageUrl}
                        onChange={(imageUrl) => updatePhoto(index, "imageUrl", imageUrl)}
                        placeholder="图片地址 /uploads/xxx.jpg"
                      />
                      <input
                        className={inputClass}
                        value={photo.caption ?? ""}
                        onChange={(e) => updatePhoto(index, "caption", e.target.value)}
                        placeholder="说明（可选）"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {formError && <p className="text-sm text-red-400">{formError}</p>}

              <div className="flex justify-end gap-3 pt-2">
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
                  className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500 disabled:opacity-50"
                >
                  {saving ? "保存中..." : "保存"}
                </button>
              </div>
            </form>
          </GlowCard>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="删除相册"
        description={
          pendingDelete
            ? `确定删除相册「${pendingDelete.title}」吗？相册及其照片记录会从数据库删除，不再被其它相册或文章引用的图片文件也会一并清理。此操作不可恢复。`
            : undefined
        }
        busy={deleteBusy}
        error={deleteError}
        onCancel={() => {
          if (!deleteBusy) setPendingDelete(null);
        }}
        onConfirm={confirmDelete}
      />

      <ConfirmDialog
        open={pendingPhotoRemoval !== null}
        title="移除照片"
        description={
          pendingPhotoRemoval !== null
            ? `确定移除第 ${pendingPhotoRemoval + 1} 张照片吗？保存相册后才会真正生效。`
            : undefined
        }
        confirmText="移除"
        onCancel={() => setPendingPhotoRemoval(null)}
        onConfirm={confirmRemovePhoto}
      />
    </div>
  );
}
