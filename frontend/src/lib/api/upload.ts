import { getAdminToken } from "@/lib/admin-auth";
import { ApiError } from "@/types/api";

export interface UploadedImage {
  url: string;
  filename: string;
}

/** 上传图片到 /api/admin/upload，返回 /uploads/<uuid>.<ext> 地址 */
export async function uploadAdminImage(file: File): Promise<UploadedImage> {
  const form = new FormData();
  form.append("file", file);

  const token = getAdminToken();
  const response = await fetch("/api/admin/upload", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });

  let json: { code?: number; message?: string; data?: UploadedImage } = {};
  try {
    json = await response.json();
  } catch {
    throw new ApiError(response.status, `服务器响应异常（${response.status}）`);
  }

  if (!response.ok || json.code !== 0 || !json.data) {
    throw new ApiError(json.code ?? response.status, json.message ?? "上传失败");
  }

  return json.data;
}

/** 删除相册后清理其图片：仅删除没有被 MDX 文章或其它相册引用的文件 */
export async function purgeUnusedImages(urls: string[]): Promise<{ deleted: string[]; kept: string[] }> {
  const token = getAdminToken();
  const response = await fetch("/api/admin/uploads/purge", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ urls }),
  });

  const json = (await response.json().catch(() => null)) as
    | { code?: number; message?: string; data?: { deleted: string[]; kept: string[] } }
    | null;

  if (!response.ok || json?.code !== 0 || !json.data) {
    throw new ApiError(json?.code ?? response.status, json?.message ?? "清理图片失败");
  }

  return json.data;
}
