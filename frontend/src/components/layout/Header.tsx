"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

const navItems = [
  { href: "/", label: "首页" },
  { href: "/life", label: "生活" },
  { href: "/album", label: "相册" },
  { href: "/gaming", label: "游戏" },
  { href: "/tech", label: "技术" },
  { href: "/series", label: "系列" },
  { href: "/guestbook", label: "留言" },
  { href: "/about", label: "关于" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // 切换页面后自动收起移动端菜单
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex shrink-0 items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-500 text-sm font-bold text-white shadow-lg shadow-violet-500/25">
            ✦
          </span>
          <span className="font-semibold tracking-tight transition-colors group-hover:text-violet-400">
            {siteConfig.name}
          </span>
        </Link>

        {/* 桌面端导航 */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-sm transition-colors lg:px-4",
                isActive(item.href)
                  ? "bg-white/10 font-medium text-foreground"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/search"
            className={cn(
              "ml-2 shrink-0 rounded-full p-2 transition",
              pathname === "/search"
                ? "bg-white/10 text-foreground"
                : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
            )}
            aria-label="搜索"
          >
            <Search className="h-4 w-4" />
          </Link>
          <ThemeToggle className="shrink-0" />
        </nav>

        {/* 移动端：搜索 + 主题 + 汉堡菜单 */}
        <div className="flex items-center gap-1 md:hidden">
          <Link
            href="/search"
            className={cn(
              "rounded-full p-2 transition",
              pathname === "/search"
                ? "bg-white/10 text-foreground"
                : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
            )}
            aria-label="搜索"
          >
            <Search className="h-4 w-4" />
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "关闭菜单" : "打开菜单"}
            aria-expanded={open}
            className="rounded-full p-2 text-muted-foreground transition hover:bg-white/5 hover:text-foreground"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-white/5 bg-background/95 backdrop-blur-xl md:hidden">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-1 px-4 py-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm transition",
                  isActive(item.href)
                    ? "bg-white/10 font-medium text-foreground"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
