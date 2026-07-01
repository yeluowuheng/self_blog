import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { verifyAdminJwt } from "@/lib/admin-jwt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
]);

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
};

const JWT_SECRET =
  process.env.JWT_SECRET ?? "myspace-dev-secret-key-at-least-32-chars!!";

async function verifyAdminToken(request: NextRequest): Promise<string | null> {
  const auth = request.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) {
    return "请先登录后台";
  }

  const token = auth.slice(7);
  if (!verifyAdminJwt(token, JWT_SECRET)) {
    return "登录已过期，请重新登录";
  }
  return null;
}

function resolveExtension(file: File): string | null {
  if (file.type && EXT_BY_TYPE[file.type]) {
    return EXT_BY_TYPE[file.type];
  }

  const fromName = path.extname(file.name).toLowerCase();
  if (/\.(jpe?g|png|gif|webp)$/i.test(file.name)) {
    return fromName === ".jpeg" ? ".jpg" : fromName;
  }

  if (file.type && ALLOWED_TYPES.has(file.type)) {
    return EXT_BY_TYPE[file.type] ?? ".jpg";
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const authError = await verifyAdminToken(request);
    if (authError) {
      return NextResponse.json(
        { code: 401, message: authError, data: null },
        { status: 401 }
      );
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return NextResponse.json(
        { code: 400, message: "无效的上传请求", data: null },
        { status: 400 }
      );
    }

    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { code: 400, message: "请选择图片文件", data: null },
        { status: 400 }
      );
    }

    const ext = resolveExtension(file);
    if (!ext) {
      return NextResponse.json(
        { code: 400, message: "仅支持 JPG、PNG、GIF、WebP", data: null },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { code: 400, message: "单张图片不能超过 5MB", data: null },
        { status: 400 }
      );
    }

    const filename = `${randomUUID()}${ext}`;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");

    await mkdir(uploadsDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadsDir, filename), buffer);

    const url = `/uploads/${filename}`;

    return NextResponse.json({
      code: 0,
      message: "ok",
      data: { url, filename },
    });
  } catch (err) {
    console.error("[upload]", err);
    return NextResponse.json(
      {
        code: 500,
        message: err instanceof Error ? err.message : "上传失败，请稍后再试",
        data: null,
      },
      { status: 500 }
    );
  }
}
