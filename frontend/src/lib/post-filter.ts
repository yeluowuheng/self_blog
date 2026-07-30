import type { PostCategory, PostMeta } from "@/types/post";

export function filterPosts(
  posts: PostMeta[],
  query: string,
  selectedTags: string[],
  selectedCategories: PostCategory[] = []
): PostMeta[] {
  const normalizedQuery = query.trim().toLowerCase();

  return posts.filter((post) => {
    const matchesQuery =
      !normalizedQuery ||
      post.title.toLowerCase().includes(normalizedQuery) ||
      post.summary.toLowerCase().includes(normalizedQuery) ||
      post.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));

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
