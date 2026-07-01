"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchAdminStats } from "@/lib/api/admin";
import { categories, postCategories } from "@/config/categories";
import { GlowCard } from "@/components/effects/GlowCard";
import { ApiError } from "@/types/api";

interface PostCounts {
  total: number;
  life: number;
  gaming: number;
  tech: number;
}

interface AdminDashboardProps {
  postCounts: PostCounts;
}

export function AdminDashboard({ postCounts }: AdminDashboardProps) {
  const [stats, setStats] = useState<{
    pendingMessages: number;
    approvedMessages: number;
    totalViews: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAdminStats()
      .then((data) => setStats(data))
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : "加载统计失败");
      });
  }, []);

  const summaryCards = [
    { label: "文章总数", value: postCounts.total, hint: "MDX 文件，Git 管理" },
    {
      label: "待审留言",
      value: stats?.pendingMessages ?? "—",
      hint: "需审核后公开",
      href: "/admin/messages",
    },
    { label: "总浏览量", value: stats?.totalViews ?? "—", hint: "全站累计" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => (
          <GlowCard key={card.label} as="div" className="!p-5">
            {card.href ? (
              <Link href={card.href} className="block">
                <StatCardContent {...card} />
              </Link>
            ) : (
              <StatCardContent {...card} />
            )}
          </GlowCard>
        ))}
      </div>

      <div>
        <h2 className="mb-4 text-sm font-medium text-muted-foreground">各分区文章</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {postCategories.map((category) => (
            <GlowCard key={category} as="div" className="!p-5">
              <Link href={`/admin/posts?category=${category}`} className="block">
                <StatCardContent
                  label={categories[category].label}
                  value={postCounts[category]}
                  hint="支持封面与正文插图"
                />
              </Link>
            </GlowCard>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <GlowCard as="div" className="!p-6">
        <h2 className="text-lg font-semibold">发布文章（生活 / 游戏 / 技术）</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          三个分区使用相同的 MDX 格式，区别仅在于 frontmatter 的 category 字段。
        </p>
        <ol className="mt-4 space-y-3 text-sm text-muted-foreground">
          <li>
            <span className="text-foreground">1.</span> 在{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs">
              frontend/content/posts/
            </code>{" "}
            新建 MDX，设置 category 为{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs">life</code>、
            <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs">gaming</code> 或{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs">tech</code>
          </li>
          <li>
            <span className="text-foreground">2.</span> 可选：设置{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs">cover</code>{" "}
            作为列表封面图
          </li>
          <li>
            <span className="text-foreground">3.</span> 到{" "}
            <Link href="/admin/upload" className="text-violet-400 hover:underline">
              图片上传
            </Link>{" "}
            上传配图，复制 Markdown 插入正文
          </li>
          <li>
            <span className="text-foreground">4.</span> 正文插图写法：{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs">
              ![描述](/uploads/xxx.jpg)
            </code>
          </li>
        </ol>
        <div className="mt-5 flex flex-wrap gap-2">
          {postCategories.map((category) => (
            <Link
              key={category}
              href={categories[category].href}
              target="_blank"
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted-foreground transition hover:text-foreground"
            >
              预览 {categories[category].label} 分区 →
            </Link>
          ))}
        </div>
      </GlowCard>

      {stats && (
        <p className="text-sm text-muted-foreground">
          已通过留言 {stats.approvedMessages} 条
        </p>
      )}
    </div>
  );
}

function StatCardContent({
  label,
  value,
  hint,
}: {
  label: string;
  value: number | string;
  hint: string;
}) {
  return (
    <>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </>
  );
}
