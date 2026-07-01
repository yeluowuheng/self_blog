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
    readingTime: stats.text,
    content,
  };
}

export function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }

  return fs
    .readdirSync(postsDirectory)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => {
      const post = parsePostFile(file);
      const { content: _, ...meta } = post;
      return meta;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPostsByCategory(category: PostCategory): PostMeta[] {
  return getAllPosts().filter((post) => post.category === category);
}

export function getPostBySlug(slug: string): Post | null {
  try {
    return parsePostFile(`${slug}.mdx`);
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
