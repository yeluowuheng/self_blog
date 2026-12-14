import { mkdir, readFile, readdir, unlink, writeFile } from "fs/promises";
import path from "path";
import matter from "gray-matter";
import { postCategories } from "@/config/categories";
import type { PostCategory } from "@/types/post";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");
const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,119}$/;

export interface PostInput {
  title: string;
  date: string;
  summary: string;
  category: string;
  tags: string[];
  cover?: string;
  series?: string;
  seriesOrder?: number;
  draft?: boolean;
  content: string;
}

export interface AdminPostSummary {
  slug: string;
  title: string;
  date: string;
  summary: string;
  category: string;
  tags: string[];
  cover?: string;
  series?: string;
  seriesOrder?: number;
  draft: boolean;
}

export interface AdminPostDetail extends AdminPostSummary {
  content: string;
}

function isCategory(value: unknown): value is PostCategory {
  return typeof value === "string" && postCategories.includes(value as PostCategory);
}

function normalizeDate(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return typeof value === "string" ? value.slice(0, 10) : "";
}

function toSummary(slug: string, data: Record<string, unknown>): AdminPostSummary {
  return {
    slug,
    title: typeof data.title === "string" ? data.title : slug,
    date: normalizeDate(data.date),
    summary: typeof data.summary === "string" ? data.summary : "",
    category: isCategory(data.category) ? data.category : "life",
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    cover: typeof data.cover === "string" ? data.cover : undefined,
    series: typeof data.series === "string" ? data.series : undefined,
    seriesOrder: typeof data.seriesOrder === "number" ? data.seriesOrder : undefined,
    draft: data.draft === true || data.draft === "true",
  };
}

/** 校验并规范化前端提交的内容 */
export function validatePostInput(raw: unknown): { ok: true; value: PostInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") return { ok: false, error: "请求内容无效" };
  const body = raw as Record<string, unknown>;

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const date = normalizeDate(body.date);
  const summary = typeof body.summary === "string" ? body.summary.trim() : "";
  const content = typeof body.content === "string" ? body.content : "";
  const category = isCategory(body.category) ? body.category : "";

  if (!title) return { ok: false, error: "标题不能为空" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: "日期格式应为 YYYY-MM-DD" };
  if (!summary) return { ok: false, error: "摘要不能为空" };
  if (!category) return { ok: false, error: "请选择生活 / 游戏 / 技术分区" };
  if (!content.trim()) return { ok: false, error: "正文不能为空" };

  const tags = Array.isArray(body.tags)
    ? body.tags.map((tag) => String(tag).trim()).filter(Boolean)
    : [];

  const series = typeof body.series === "string" && body.series.trim() ? body.series.trim() : undefined;
  const seriesOrderRaw = body.seriesOrder;
  const seriesOrder =
    typeof seriesOrderRaw === "number" && Number.isFinite(seriesOrderRaw)
      ? Math.trunc(seriesOrderRaw)
      : undefined;

  return {
    ok: true,
    value: {
      title,
      date,
      summary,
      category,
      tags,
      content,
      cover: typeof body.cover === "string" && body.cover.trim() ? body.cover.trim() : undefined,
      series,
      seriesOrder,
      draft: body.draft === true,
    },
  };
}

function serialize(input: PostInput): string {
  const lines: string[] = ["---"];
  // 用 JSON.stringify 输出，保证中文、特殊字符和看似日期的字符串都被正确加引号
  lines.push(`title: ${JSON.stringify(input.title)}`);
  lines.push(`date: ${JSON.stringify(input.date)}`);
  lines.push(`summary: ${JSON.stringify(input.summary)}`);
  lines.push(`category: ${input.category}`);
  lines.push(`tags: ${JSON.stringify(input.tags)}`);
  if (input.cover) lines.push(`cover: ${JSON.stringify(input.cover)}`);
  if (input.series) lines.push(`series: ${JSON.stringify(input.series)}`);
  if (typeof input.seriesOrder === "number") lines.push(`seriesOrder: ${input.seriesOrder}`);
  lines.push(`draft: ${input.draft ? "true" : "false"}`);
  lines.push("---", "");
  lines.push(input.content.replace(/\r\n/g, "\n").trim(), "");
  return lines.join("\n");
}

export async function listAdminPosts(): Promise<AdminPostSummary[]> {
  await mkdir(POSTS_DIR, { recursive: true });
  const files = (await readdir(POSTS_DIR)).filter((file) => file.endsWith(".mdx"));

  const posts = await Promise.all(
    files.map(async (file) => {
      const raw = await readFile(path.join(POSTS_DIR, file), "utf8");
      return toSummary(file.replace(/\.mdx$/, ""), matter(raw).data);
    })
  );

  return posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
}

export async function readAdminPost(slug: string): Promise<AdminPostDetail | null> {
  if (!SLUG_PATTERN.test(slug)) return null;
  try {
    const raw = await readFile(path.join(POSTS_DIR, `${slug}.mdx`), "utf8");
    const { data, content } = matter(raw);
    return { ...toSummary(slug, data), content: content.replace(/^\n+/, "") };
  } catch {
    return null;
  }
}

export async function createAdminPost(
  slug: string,
  input: PostInput
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!SLUG_PATTERN.test(slug)) {
    return { ok: false, error: "URL 标识只能用小写字母、数字和连字符，例如 my-first-post" };
  }

  await mkdir(POSTS_DIR, { recursive: true });
  const target = path.join(POSTS_DIR, `${slug}.mdx`);

  try {
    await readFile(target, "utf8");
    return { ok: false, error: `文章 ${slug} 已存在，换一个 URL 标识` };
  } catch {
    /* 不存在，可以创建 */
  }

  await writeFile(target, serialize(input), "utf8");
  return { ok: true };
}

export async function updateAdminPost(
  slug: string,
  input: PostInput
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!SLUG_PATTERN.test(slug)) return { ok: false, error: "文章标识无效" };

  const target = path.join(POSTS_DIR, `${slug}.mdx`);
  try {
    await readFile(target, "utf8");
  } catch {
    return { ok: false, error: `文章 ${slug} 不存在` };
  }

  await writeFile(target, serialize(input), "utf8");
  return { ok: true };
}

export async function deleteAdminPost(slug: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!SLUG_PATTERN.test(slug)) return { ok: false, error: "文章标识无效" };
  try {
    await unlink(path.join(POSTS_DIR, `${slug}.mdx`));
    return { ok: true };
  } catch {
    return { ok: false, error: `文章 ${slug} 不存在` };
  }
}
