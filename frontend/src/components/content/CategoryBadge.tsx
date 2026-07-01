import { categories } from "@/config/categories";
import type { PostCategory } from "@/types/post";
import { cn } from "@/lib/utils";

interface CategoryBadgeProps {
  category: PostCategory;
  className?: string;
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const meta = categories[category];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        meta.badgeClass,
        className
      )}
    >
      <span aria-hidden>{meta.emoji}</span>
      {meta.label}
    </span>
  );
}
