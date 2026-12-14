import { NextResponse } from "next/server";
import { readFile, stat } from "fs/promises";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

const NOT_FOUND = () => new NextResponse("Not found", { status: 404 });

/**
 * 运行时上传的图片必须由这里返回：
 * Next.js 只会把「构建时」就存在于 public/ 的文件当静态资源，
 * 后台新上传到 public/uploads 的文件不会自动暴露。
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await params;
  if (!segments || segments.length === 0) return NOT_FOUND();

  const resolved = path.resolve(UPLOAD_DIR, ...segments);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) return NOT_FOUND();

  const type = CONTENT_TYPES[path.extname(resolved).toLowerCase()];
  if (!type) return NOT_FOUND();

  try {
    const info = await stat(resolved);
    if (!info.isFile()) return NOT_FOUND();

    const data = await readFile(resolved);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Content-Length": String(data.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NOT_FOUND();
  }
}
