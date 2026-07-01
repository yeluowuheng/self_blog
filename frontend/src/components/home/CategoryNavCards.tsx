import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categoryList } from "@/config/categories";
import { cn } from "@/lib/utils";

export function CategoryNavCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {categoryList.map((cat) => (
        <Link
          key={cat.key}
          href={cat.href}
          className={cn(
            "group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition",
            "hover:border-white/20 hover:bg-white/[0.07]"
          )}
        >
          <div
            className={cn(
              "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-60",
              cat.gradient
            )}
          />
          <div className="relative">
            <span className="text-3xl">{cat.emoji}</span>
            <h3 className="mt-3 text-lg font-semibold">{cat.label}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {cat.description}
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm text-violet-400 transition group-hover:gap-2">
              去看看
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
