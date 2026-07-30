import type { PostCategory, PostMeta } from "@/types/post";
import { getAllPosts } from "@/lib/posts";

export interface SeriesInfo {
  name: string;
  slug: string;
  posts: PostMeta[];
}

export function seriesToSlug(series: string): string {
  return encodeURIComponent(series.trim());
}

export function slugToSeries(slug: string): string {
  return decodeURIComponent(slug);
}

function sortSeriesPosts(posts: PostMeta[]): PostMeta[] {
  return [...posts].sort((a, b) => {
    const orderA = a.seriesOrder ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.seriesOrder ?? Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });
}

export function getAllSeries(): SeriesInfo[] {
  const grouped = new Map<string, PostMeta[]>();

  for (const post of getAllPosts()) {
    if (!post.series) continue;
    const list = grouped.get(post.series) ?? [];
    list.push(post);
    grouped.set(post.series, list);
  }

  return [...grouped.entries()]
    .map(([name, posts]) => ({
      name,
      slug: seriesToSlug(name),
      posts: sortSeriesPosts(posts),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
}

export function getSeriesBySlug(slug: string): SeriesInfo | null {
  const name = slugToSeries(slug);
  const posts = sortSeriesPosts(
    getAllPosts().filter((post) => post.series === name)
  );

  if (posts.length === 0) {
    return null;
  }

  return { name, slug: seriesToSlug(name), posts };
}

export function getSeriesPosts(seriesName: string): PostMeta[] {
  return sortSeriesPosts(getAllPosts().filter((post) => post.series === seriesName));
}

export function getSeriesNavigation(current: PostMeta) {
  if (!current.series) {
    return null;
  }

  const posts = getSeriesPosts(current.series);
  const index = posts.findIndex((post) => post.slug === current.slug);
  if (index === -1) {
    return null;
  }

  return {
    name: current.series,
    slug: seriesToSlug(current.series),
    current: index + 1,
    total: posts.length,
    prev: index > 0 ? posts[index - 1] : null,
    next: index < posts.length - 1 ? posts[index + 1] : null,
    posts,
  };
}

export function getAllSeriesSlugs(): string[] {
  return getAllSeries().map((series) => series.slug);
}

export function getSeriesByCategory(category: PostCategory): SeriesInfo[] {
  return getAllSeries().filter((series) =>
    series.posts.some((post) => post.category === category)
  );
}
