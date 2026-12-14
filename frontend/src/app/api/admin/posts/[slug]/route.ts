import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { badRequest, checkAdmin, notFound, unauthorized } from "@/lib/admin-api";
import {
  deleteAdminPost,
  readAdminPost,
  updateAdminPost,
  validatePostInput,
} from "@/lib/posts-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

function refreshCaches(slug?: string) {
  revalidatePath("/", "layout");
  if (slug) revalidatePath(`/posts/${slug}`);
}

export async function GET(request: NextRequest, context: RouteContext) {
  const error = checkAdmin(request);
  if (error) return unauthorized(error);

  const { slug } = await context.params;
  const post = await readAdminPost(decodeURIComponent(slug));
  if (!post) return notFound("文章不存在");

  return NextResponse.json({ code: 0, message: "ok", data: post });
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const error = checkAdmin(request);
  if (error) return unauthorized(error);

  const { slug } = await context.params;
  const decoded = decodeURIComponent(slug);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return badRequest("请求内容不是合法 JSON");
  }

  const parsed = validatePostInput(payload);
  if (!parsed.ok) return badRequest(parsed.error);

  const result = await updateAdminPost(decoded, parsed.value);
  if (!result.ok) return badRequest(result.error);

  refreshCaches(decoded);
  return NextResponse.json({ code: 0, message: "ok", data: { slug: decoded } });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const error = checkAdmin(request);
  if (error) return unauthorized(error);

  const { slug } = await context.params;
  const decoded = decodeURIComponent(slug);

  const result = await deleteAdminPost(decoded);
  if (!result.ok) return badRequest(result.error);

  refreshCaches(decoded);
  return NextResponse.json({ code: 0, message: "ok", data: { slug: decoded } });
}
