import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { badRequest, checkAdmin, unauthorized } from "@/lib/admin-api";
import { createAdminPost, listAdminPosts, validatePostInput } from "@/lib/posts-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function refreshCaches() {
  revalidatePath("/", "layout");
}

export async function GET(request: NextRequest) {
  const error = checkAdmin(request);
  if (error) return unauthorized(error);

  const posts = await listAdminPosts();
  return NextResponse.json({ code: 0, message: "ok", data: posts });
}

export async function POST(request: NextRequest) {
  const error = checkAdmin(request);
  if (error) return unauthorized(error);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return badRequest("请求内容不是合法 JSON");
  }

  const body = payload as { slug?: unknown } & Record<string, unknown>;
  const slug = typeof body.slug === "string" ? body.slug.trim() : "";

  const parsed = validatePostInput(body);
  if (!parsed.ok) return badRequest(parsed.error);

  const result = await createAdminPost(slug, parsed.value);
  if (!result.ok) return badRequest(result.error);

  refreshCaches();
  return NextResponse.json({ code: 0, message: "ok", data: { slug } });
}
