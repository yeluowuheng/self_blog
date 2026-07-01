import { apiUrl } from "@/config/api";
import type { ApiResult } from "@/types/api";
import { ApiError } from "@/types/api";

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new ApiError(
      response.status,
      response.status === 404
        ? "无法连接后端 API，请确认 Spring Boot 已在 8080 端口运行"
        : `服务器返回异常（${response.status}）`
    );
  }

  const json = (await response.json()) as ApiResult<T>;

  if (!response.ok || json.code !== 0) {
    throw new ApiError(json.code ?? response.status, json.message ?? "请求失败");
  }

  return json.data;
}

async function safeFetch(url: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiError(0, "请求超时，请确认后端已启动（http://localhost:8080）");
    }
    throw new ApiError(
      0,
      "无法连接后端，请确认 Spring Boot 已启动（http://localhost:8080）"
    );
  } finally {
    clearTimeout(timeout);
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await safeFetch(apiUrl(path), {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  return parseResponse<T>(response);
}

export async function apiPost<T, B = unknown>(path: string, body?: B): Promise<T> {
  const response = await safeFetch(apiUrl(path), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return parseResponse<T>(response);
}
