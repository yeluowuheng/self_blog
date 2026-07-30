"use client";

import { useEffect, useState } from "react";
import { List } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TocItem } from "@/lib/toc";

interface PostTocProps {
  items: TocItem[];
  placement: "inline" | "sidebar";
}

function TocNav({
  items,
  activeId,
  onNavigate,
}: {
  items: TocItem[];
  activeId: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="文章目录">
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={onNavigate}
              className={cn(
                "block text-sm leading-snug transition",
                item.level === 3 ? "pl-3" : "",
                activeId === item.id
                  ? "font-medium text-violet-400"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function PostToc({ items, placement }: PostTocProps) {
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: 0 }
    );

    for (const item of items) {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    }

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) {
    return null;
  }

  if (placement === "inline") {
    return (
      <div className="mb-8 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <List className="h-4 w-4" />
            目录
          </span>
          <span className="text-muted-foreground">{items.length} 节</span>
        </button>
        {mobileOpen && (
          <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-4">
            <TocNav
              items={items}
              activeId={activeId}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-24">
        <p className="mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          目录
        </p>
        <TocNav items={items} activeId={activeId} />
      </div>
    </aside>
  );
}
