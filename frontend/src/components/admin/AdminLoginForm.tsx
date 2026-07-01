"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { adminLogin } from "@/lib/api/admin";
import { setAdminToken } from "@/lib/admin-auth";
import { ApiError } from "@/types/api";
import { cn } from "@/lib/utils";

export function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await adminLogin(username.trim(), password.trim());
      setAdminToken(result.token);
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "登录失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-sm space-y-5">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-300">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-xl font-semibold">后台登录</h1>
        <p className="mt-2 text-sm text-muted-foreground">站点概览 · 留言 · 图片</p>
      </div>

      <div className="space-y-4">
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="用户名"
          required
          autoComplete="username"
          className={inputClass}
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="密码"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </div>

      {error && <p className="text-center text-sm text-red-400">{error}</p>}

      {process.env.NODE_ENV === "development" && (
        <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-3 text-center text-xs text-muted-foreground">
          <p>
            本地默认账号：<span className="font-mono text-foreground">admin</span>
          </p>
          <p className="mt-1">
            密码：<span className="font-mono text-foreground">change_me</span>（注意下划线）
          </p>
          <button
            type="button"
            onClick={() => {
              setUsername("admin");
              setPassword("change_me");
              setError(null);
            }}
            className="mt-3 text-violet-400 transition hover:text-violet-300"
          >
            一键填入测试账号
          </button>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 py-3 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-60"
      >
        {loading ? "登录中..." : "登录"}
      </button>
    </form>
  );
}

const inputClass = cn(
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition",
  "focus:border-violet-400/40 focus:ring-1 focus:ring-violet-400/20"
);
