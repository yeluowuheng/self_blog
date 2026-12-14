import { verifyAdminJwt } from "@/lib/admin-jwt";

const JWT_SECRET =
  process.env.JWT_SECRET ?? "myspace-dev-secret-key-at-least-32-chars!!";

/**
 * 校验后台 token。
 * 返回 null 表示通过；否则返回可以直接回给前端的错误信息。
 */
export function checkAdmin(request: Request): string | null {
  const auth = request.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) {
    return "请先登录后台";
  }
  if (!verifyAdminJwt(auth.slice(7), JWT_SECRET)) {
    return "登录已过期，请重新登录";
  }
  return null;
}

export function unauthorized(message: string) {
  return Response.json({ code: 401, message, data: null }, { status: 401 });
}

export function badRequest(message: string) {
  return Response.json({ code: 400, message, data: null }, { status: 400 });
}

export function notFound(message: string) {
  return Response.json({ code: 404, message, data: null }, { status: 404 });
}
