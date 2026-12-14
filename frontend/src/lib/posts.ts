import fs from "fs";
import path from "path";
import matter from "gray-matter";
import readingTime from "reading-time";
import type { Post, PostCategory, PostMeta } from "@/types/post";

const postsDirectory = path.join(process.cwd(), "content/posts");

function parseCategory(value: unknown): PostCategory {
  if (value === "life" || value === "gaming" || value === "tech") {
    return value;
  }
  return "life";
}

function parseDraft(value: unknown): boolean {
  return value === true || value === "true";
}

function parsePostFile(filename: string): Post {
  const slug = filename.replace(/\.mdx$/, "");
  const fullPath = path.join(postsDirectory, filename);
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);
  const stats = readingTime(content);

  return {
    slug,
    title: data.title as string,
    date: data.date as string,
    summary: data.summary as string,
    tags: (data.tags as string[]) ?? [],
    category: parseCategory(data.category),
    cover: data.cover as string | undefined,
    draft: parseDraft(data.draft),
    series: typeof data.series === "string" ? data.series.trim() : undefined,
    seriesOrder:
      typeof data.seriesOrder === "number"
        ? data.seriesOrder
        : typeof data.seriesOrder === "string" && data.seriesOrder !== ""
          ? Number(data.seriesOrder)
          : undefined,
    readingTime: stats.text,
    content,
  };
}

function toMeta(post: Post): PostMeta {
  const { content, ...meta } = post;
  return meta;
}

function isPublished(post: Post | PostMeta): boolean {
  return !post.draft;
}

function sortByDate(posts: PostMeta[]): PostMeta[] {
  return [...posts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function getAllPosts(includeDrafts = false): PostMeta[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }

  const posts = fs
    .readdirSync(postsDirectory)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => toMeta(parsePostFile(file)));

  const visible = includeDrafts ? posts : posts.filter(isPublished);
  return sortByDate(visible);
}

/** 带正文的文章列表，供全站搜索匹配正文使用 */
export function getAllPostsWithContent(includeDrafts = false): PostMeta[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }

  const posts = fs
    .readdirSync(postsDirectory)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => {
      const post = parsePostFile(file);
      return { ...toMeta(post), content: post.content };
    });

  const visible = includeDrafts ? posts : posts.filter(isPublished);
  return sortByDate(visible);
}

export function getPostsByCategory(category: PostCategory): PostMeta[] {
  return getAllPosts().filter((post) => post.category === category);
}

export function getPostBySlug(slug: string, includeDrafts = false): Post | null {
  try {
    const post = parsePostFile(`${slug}.mdx`);
    if (!includeDrafts && post.draft) {
      return null;
    }
    return post;
  } catch {
    return null;
  }
}

export function getAllTags(): string[] {
  const tags = getAllPosts().flatMap((post) => post.tags);
  return [...new Set(tags)].sort((a, b) => a.localeCompare(b, "zh-CN"));
}

export function getTagsByCategory(category: PostCategory): string[] {
  const tags = getPostsByCategory(category).flatMap((post) => post.tags);
  return [...new Set(tags)].sort((a, b) => a.localeCompare(b, "zh-CN"));
}

export function getAllSlugs(): string[] {
  return getAllPosts().map((post) => post.slug);
}

export function getPostCounts() {
  const posts = getAllPosts();
  return {
    total: posts.length,
    life: posts.filter((p) => p.category === "life").length,
    gaming: posts.filter((p) => p.category === "gaming").length,
    tech: posts.filter((p) => p.category === "tech").length,
  };
}

export function getRelatedPosts(current: PostMeta, limit = 3): PostMeta[] {
  const candidates = getAllPosts().filter((post) => post.slug !== current.slug);

  const scored = candidates.map((post) => {
    let score = 0;
    if (post.category === current.category) score += 2;
    score += post.tags.filter((tag) => current.tags.includes(tag)).length;
    return { post, score };
  });

  const related = scored
    .filter(({ score }) => score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.post.date).getTime() - new Date(a.post.date).getTime();
    })
    .map(({ post }) => post);

  if (related.length >= limit) {
    return related.slice(0, limit);
  }

  const fallback = sortByDate(
    candidates.filter((post) => !related.some((item) => item.slug === post.slug))
  );

  return [...related, ...fallback].slice(0, limit);
}
