import type { PostCategory, PostMeta } from "@/types/post";

export function filterPosts(
  posts: PostMeta[],
  query: string,
  selectedTags: string[],
  selectedCategories: PostCategory[] = []
): PostMeta[] {
  const normalizedQuery = query.trim().toLowerCase();

  return posts.filter((post) => {
    // 标题、摘要、标签、正文（正文只有搜索页会传入）都参与匹配
    const haystack = [post.title, post.summary, post.content ?? "", ...post.tags]
      .join("\n")
      .toLowerCase();
    const matchesQuery = !normalizedQuery || haystack.includes(normalizedQuery);

    const matchesTags =
      selectedTags.length === 0 ||
      selectedTags.some((tag) => post.tags.includes(tag));

    const matchesCategory =
      selectedCategories.length === 0 || selectedCategories.includes(post.category);

    return matchesQuery && matchesTags && matchesCategory;
  });
}

export function getTagsFromPosts(posts: PostMeta[]): string[] {
  const tagSet = new Set<string>();
  posts.forEach((post) => post.tags.forEach((tag) => tagSet.add(tag)));
  return [...tagSet].sort((a, b) => a.localeCompare(b, "zh-CN"));
}
