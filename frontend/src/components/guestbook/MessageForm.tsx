"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { createMessage } from "@/lib/api/messages";
import { ApiError } from "@/types/api";
import { cn } from "@/lib/utils";

export function MessageForm() {
  const [nickname, setNickname] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const trimmedNickname = nickname.trim();
    const trimmedContent = content.trim();

    if (!trimmedNickname) {
      setError("请填写昵称");
      return;
    }
    if (!trimmedContent) {
      setError("请填写留言内容");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await createMessage({
        nickname: trimmedNickname,
        content: trimmedContent,
      });
      setNickname("");
      setContent("");
      setSuccess(result.message || "留言已提交，审核通过后将展示在留言板");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("提交失败，请稍后再试");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
      <div>
        <label htmlFor="nickname" className="mb-2 block text-sm font-medium">
          昵称
        </label>
        <input
          id="nickname"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={32}
          placeholder="怎么称呼你"
          className={inputClass}
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="content" className="mb-2 block text-sm font-medium">
          留言
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={500}
          rows={4}
          placeholder="说点什么吧..."
          className={cn(inputClass, "resize-none")}
          disabled={loading}
        />
        <p className="mt-1 text-right text-xs text-muted-foreground">
          {content.length}/500
        </p>
      </div>

      <p className="text-xs text-muted-foreground">
        留言需经审核通过后才会展示在右侧列表
      </p>

      {error && (
        <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-600 px-6 py-2.5 text-sm font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {loading ? "提交中..." : "发布留言"}
      </button>
    </form>
  );
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm backdrop-blur-md outline-none transition focus:border-violet-400/40 focus:ring-1 focus:ring-violet-400/20 disabled:opacity-60";
