"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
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

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-6">
        <Link href="/" className="group flex shrink-0 items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-500 text-sm font-bold text-white shadow-lg shadow-violet-500/25">
            ✦
          </span>
          <span className="font-semibold tracking-tight transition-colors group-hover:text-violet-400">
            {siteConfig.name}
          </span>
        </Link>

        <nav className="flex items-center gap-0.5 overflow-x-auto sm:gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-sm transition-colors sm:px-4",
                pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href))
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
              "ml-1 shrink-0 rounded-full p-2 transition sm:ml-2",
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
      </div>
    </header>
  );
}
