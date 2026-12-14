import { NextRequest, NextResponse } from "next/server";
import { readdir, readFile, unlink } from "fs/promises";
import path from "path";
import { verifyAdminJwt } from "@/lib/admin-jwt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const JWT_SECRET =
  process.env.JWT_SECRET ?? "myspace-dev-secret-key-at-least-32-chars!!";
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const CONTENT_DIR = path.join(process.cwd(), "content");
const BACKEND_URL = process.env.BACKEND_INTERNAL_URL ?? "http://localhost:8080";

function unauthorized(message: string) {
  return NextResponse.json({ code: 401, message, data: null }, { status: 401 });
}

/** 收集 content 下所有 MDX 正文里出现的 /uploads 文件名 */
async function mdxReferences(): Promise<string> {
  const parts: string[] = [];
  async function walk(dir: string) {
    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (/\.mdx?$/i.test(entry.name)) {
        try {
          parts.push(await readFile(full, "utf8"));
        } catch {
          /* ignore */
        }
      }
    }
  }
  await walk(CONTENT_DIR);
  return parts.join("\n");
}

/** 收集数据库里所有相册封面与照片地址（沿用调用者的管理员 token 访问后端） */
async function albumReferences(auth: string): Promise<string[]> {
  const headers = { Authorization: auth, Accept: "application/json" };
  const urls: string[] = [];

  const listRes = await fetch(`${BACKEND_URL}/api/v1/admin/albums?page=1&size=200`, {
    headers,
    cache: "no-store",
  });
  if (!listRes.ok) return urls;

  const list = (await listRes.json()) as {
    data?: { records?: { id: number; coverUrl?: string }[] };
  };
  const records = list.data?.records ?? [];

  for (const record of records) {
    if (record.coverUrl) urls.push(record.coverUrl);
    const detailRes = await fetch(`${BACKEND_URL}/api/v1/admin/albums/${record.id}`, {
      headers,
      cache: "no-store",
    });
    if (!detailRes.ok) continue;
    const detail = (await detailRes.json()) as {
      data?: { photos?: { imageUrl?: string }[] };
    };
    for (const photo of detail.data?.photos ?? []) {
      if (photo.imageUrl) urls.push(photo.imageUrl);
    }
  }

  return urls;
}

/**
 * 删除相册后清理图片文件：只删真正没人再引用的 /uploads 图片。
 * 引用来源：content 下的 MDX、数据库里剩余的相册封面/照片。
 */
export async function POST(request: NextRequest) {
  const auth = request.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ") || !verifyAdminJwt(auth.slice(7), JWT_SECRET)) {
    return unauthorized("登录已过期，请重新登录");
  }

  let body: { urls?: unknown };
  try {
    body = (await request.json()) as { urls?: unknown };
  } catch {
    return NextResponse.json(
      { code: 400, message: "无效的请求", data: null },
      { status: 400 }
    );
  }

  const candidates = Array.isArray(body.urls)
    ? body.urls.filter((u): u is string => typeof u === "string" && u.startsWith("/uploads/"))
    : [];

  if (candidates.length === 0) {
    return NextResponse.json({ code: 0, message: "ok", data: { deleted: [], kept: [] } });
  }

  const [mdxText, albumUrls] = await Promise.all([
    mdxReferences(),
    albumReferences(auth).catch(() => [] as string[]),
  ]);

  const deleted: string[] = [];
  const kept: string[] = [];

  for (const url of candidates) {
    const filename = path.basename(url);
    if (!filename) continue;

    const usedInMdx = mdxText.includes(filename);
    const usedInAlbum = albumUrls.some((u) => u && path.basename(u) === filename);
    if (usedInMdx || usedInAlbum) {
      kept.push(url);
      continue;
    }

    const target = path.join(UPLOAD_DIR, filename);
    try {
      await unlink(target);
      deleted.push(url);
    } catch {
      /* 文件可能已被删除，忽略 */
    }
  }

  return NextResponse.json({ code: 0, message: "ok", data: { deleted, kept } });
}
