import type { PostCategory } from "@/types/post";

export const postCategories: PostCategory[] = ["life", "gaming", "tech"];

export const categories: Record<
  PostCategory,
  {
    label: string;
    href: string;
    description: string;
    emoji: string;
    gradient: string;
    badgeClass: string;
  }
> = {
  life: {
    label: "生活",
    href: "/life",
    description: "日常碎片、旅行、美食与随便聊聊",
    emoji: "☕",
    gradient: "from-amber-500/20 to-orange-500/10",
    badgeClass: "border-amber-500/25 bg-amber-500/10 text-amber-300",
  },
  gaming: {
    label: "游戏",
    href: "/gaming",
    description: "通关记录、联机日常与游戏碎碎念",
    emoji: "🎮",
    gradient: "from-emerald-500/20 to-cyan-500/10",
    badgeClass: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  },
  tech: {
    label: "技术",
    href: "/tech",
    description: "学习笔记、项目复盘与折腾记录",
    emoji: "💻",
    gradient: "from-violet-500/20 to-fuchsia-500/10",
    badgeClass: "border-violet-500/25 bg-violet-500/10 text-violet-300",
  },
};

export const categoryList = postCategories.map((key) => ({
  key,
  ...categories[key],
}));

export function getCategoryMeta(category: PostCategory) {
  return categories[category];
}

export function getPostUrl(slug: string) {
  return `/posts/${slug}`;
}
