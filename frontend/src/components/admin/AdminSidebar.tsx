"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  ImagePlus,
  Images,
  LogOut,
  ArrowLeft,
} from "lucide-react";
import { clearAdminToken } from "@/lib/admin-auth";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "概览", icon: LayoutDashboard, exact: true },
  { href: "/admin/messages", label: "留言管理", icon: MessageSquare },
  { href: "/admin/posts", label: "文章列表", icon: FileText },
  { href: "/admin/albums", label: "相册管理", icon: Images },
  { href: "/admin/upload", label: "图片上传", icon: ImagePlus },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    clearAdminToken();
    router.replace("/admin/login");
  }

  return (
    <aside className="flex w-full shrink-0 flex-col gap-6 lg:w-52">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          站点管理
        </p>
        <p className="mt-1 text-sm text-muted-foreground">内容在 MDX，动态数据在此管理</p>
      </div>

      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition",
                active
                  ? "bg-violet-500/15 text-violet-200"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-2 border-t border-white/10 pt-4">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground transition hover:bg-white/5 hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          返回站点
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          退出登录
        </button>
      </div>
    </aside>
  );
}
