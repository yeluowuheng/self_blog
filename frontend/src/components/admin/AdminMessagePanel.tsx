"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  approveMessage,
  createAdminMessage,
  deleteAdminMessage,
  fetchAdminMessages,
  rejectMessage,
  updateAdminMessage,
  type AdminMessageInput,
} from "@/lib/api/admin";
import { isAdminLoggedIn } from "@/lib/admin-auth";
import type { AdminMessageItem } from "@/types/api";
import { ApiError } from "@/types/api";
import { GlowCard } from "@/components/effects/GlowCard";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { formatDate, cn } from "@/lib/utils";

type FilterStatus = "PENDING" | "APPROVED" | "REJECTED" | "ALL";

const statusLabels: Record<string, string> = {
  PENDING: "待审核",
  APPROVED: "已通过",
  REJECTED: "已拒绝",
};

const statusStyles: Record<string, string> = {
  PENDING: "border-amber-500/25 bg-amber-500/10 text-amber-300",
  APPROVED: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  REJECTED: "border-red-500/25 bg-red-500/10 text-red-300",
};

const emptyForm: AdminMessageInput = {
  nickname: "",
  content: "",
  status: "APPROVED",
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none transition focus:border-violet-400/40 focus:ring-1 focus:ring-violet-400/20";

export function AdminMessagePanel() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterStatus>("PENDING");
  const [messages, setMessages] = useState<AdminMessageItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminMessageItem | null>(null);
  const [form, setForm] = useState<AdminMessageInput>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<AdminMessageItem | null>(null);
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
      const status = filter === "ALL" ? undefined : filter;
      const data = await fetchAdminMessages(status, 1, 50);
      setMessages(data.records);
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
  }, [filter, router]);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(msg: AdminMessageItem) {
    setEditing(msg);
    setForm({
      nickname: msg.nickname,
      content: msg.content,
      status: msg.status,
    });
    setFormError(null);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const nickname = form.nickname.trim();
    const content = form.content.trim();

    if (!nickname || !content) {
      setFormError("请填写昵称和内容");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const payload = { ...form, nickname, content };
      if (editing) {
        await updateAdminMessage(editing.id, payload);
      } else {
        await createAdminMessage(payload);
      }
      closeForm();
      await load();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  async function handleApprove(id: number) {
    setActionId(id);
    try {
      await approveMessage(id);
      await load();
    } finally {
      setActionId(null);
    }
  }

  async function handleReject(id: number) {
    setActionId(id);
    try {
      await rejectMessage(id);
      await load();
    } finally {
      setActionId(null);
    }
  }

  function handleDelete(msg: AdminMessageItem) {
    setDeleteError(null);
    setPendingDelete(msg);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await deleteAdminMessage(pendingDelete.id);
      if (editing?.id === pendingDelete.id) closeForm();
      setPendingDelete(null);
      await load();
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : "删除失败");
    } finally {
      setDeleteBusy(false);
    }
  }

  const filters: { key: FilterStatus; label: string }[] = [
    { key: "PENDING", label: "待审核" },
    { key: "APPROVED", label: "已通过" },
    { key: "REJECTED", label: "已拒绝" },
    { key: "ALL", label: "全部" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm transition",
                filter === item.key
                  ? "border-violet-400/40 bg-violet-500/15 text-violet-200"
                  : "border-white/10 bg-white/5 text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-4 py-1.5 text-sm text-violet-200 transition hover:bg-violet-500/25"
        >
          <Plus className="h-4 w-4" />
          新建留言
        </button>
      </div>

      {!loading && !error && (
        <p className="text-xs text-muted-foreground">共 {total} 条</p>
      )}

      {formOpen && (
        <GlowCard as="div" className="!p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-medium">{editing ? "编辑留言" : "新建留言"}</h3>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1 text-muted-foreground transition hover:bg-white/5 hover:text-foreground"
              aria-label="关闭"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="admin-msg-nickname" className="mb-1.5 block text-xs text-muted-foreground">
                  昵称
                </label>
                <input
                  id="admin-msg-nickname"
                  value={form.nickname}
                  onChange={(e) => setForm((f) => ({ ...f, nickname: e.target.value }))}
                  maxLength={32}
                  className={inputClass}
                  disabled={saving}
                />
              </div>
              <div>
                <label htmlFor="admin-msg-status" className="mb-1.5 block text-xs text-muted-foreground">
                  状态
                </label>
                <select
                  id="admin-msg-status"
                  value={form.status}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      status: e.target.value as AdminMessageInput["status"],
                    }))
                  }
                  className={inputClass}
                  disabled={saving}
                >
                  <option value="PENDING">待审核</option>
                  <option value="APPROVED">已通过</option>
                  <option value="REJECTED">已拒绝</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="admin-msg-content" className="mb-1.5 block text-xs text-muted-foreground">
                内容
              </label>
              <textarea
                id="admin-msg-content"
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                maxLength={500}
                rows={4}
                className={cn(inputClass, "resize-none")}
                disabled={saving}
              />
              <p className="mt-1 text-right text-xs text-muted-foreground">
                {form.content.length}/500
              </p>
            </div>
            {formError && <p className="text-sm text-red-400">{formError}</p>}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 px-4 py-2 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-60"
              >
                {saving ? "保存中..." : editing ? "保存修改" : "创建留言"}
              </button>
              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg border border-white/10 px-4 py-2 text-sm text-muted-foreground transition hover:bg-white/5"
              >
                取消
              </button>
            </div>
          </form>
        </GlowCard>
      )}

      {loading && <p className="text-center text-muted-foreground">加载中...</p>}
      {error && <p className="text-center text-red-400">{error}</p>}

      {!loading && !error && messages.length === 0 && (
        <p className="py-12 text-center text-muted-foreground">暂无留言</p>
      )}

      <div className="space-y-4">
        {messages.map((msg) => (
          <GlowCard key={msg.id} as="article" className="!p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{msg.nickname}</p>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-xs",
                      statusStyles[msg.status]
                    )}
                  >
                    {statusLabels[msg.status]}
                  </span>
                  <span className="text-xs text-muted-foreground">#{msg.id}</span>
                </div>
                <time className="text-xs text-muted-foreground">
                  {formatDate(msg.createdAt)}
                </time>
              </div>

              <div className="flex flex-wrap gap-2">
                {msg.status === "PENDING" && (
                  <>
                    <button
                      type="button"
                      disabled={actionId === msg.id}
                      onClick={() => handleApprove(msg.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      通过
                    </button>
                    <button
                      type="button"
                      disabled={actionId === msg.id}
                      onClick={() => handleReject(msg.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      拒绝
                    </button>
                  </>
                )}
                <button
                  type="button"
                  disabled={actionId === msg.id}
                  onClick={() => openEdit(msg)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-muted-foreground transition hover:text-foreground disabled:opacity-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  编辑
                </button>
                <button
                  type="button"
                  disabled={actionId === msg.id}
                  onClick={() => handleDelete(msg)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-500/15 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  删除
                </button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap leading-relaxed text-muted-foreground">
              {msg.content}
            </p>
          </GlowCard>
        ))}
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="删除留言"
        description={
          pendingDelete
            ? `确定删除「${pendingDelete.nickname}」的这条留言吗？此操作不可恢复。`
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
