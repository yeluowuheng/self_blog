import { apiUrl } from "@/config/api";
import { getAdminToken, clearAdminToken } from "@/lib/admin-auth";
import type { ApiResult } from "@/types/api";
import { ApiError } from "@/types/api";

async function parseResponse<T>(response: Response): Promise<T> {
  const json = (await response.json()) as ApiResult<T>;

  if (response.status === 401) {
    clearAdminToken();
  }

  if (!response.ok || json.code !== 0) {
    throw new ApiError(json.code ?? response.status, json.message ?? "请求失败");
  }

  return json.data;
}

function authHeaders(): HeadersInit {
  const token = getAdminToken();
  return {
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function apiGetAuth<T>(path: string): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method: "GET",
    headers: authHeaders(),
    cache: "no-store",
  });
  return parseResponse<T>(response);
}

export async function apiPostAuth<T, B = unknown>(path: string, body: B): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method: "POST",
    headers: {
      ...authHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  return parseResponse<T>(response);
}

export async function apiPatchAuth<T>(path: string): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method: "PATCH",
    headers: authHeaders(),
  });
  return parseResponse<T>(response);
}

export async function apiPutAuth<T, B = unknown>(path: string, body: B): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method: "PUT",
    headers: {
      ...authHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  return parseResponse<T>(response);
}

export async function apiDeleteAuth(path: string): Promise<void> {
  const response = await fetch(apiUrl(path), {
    method: "DELETE",
    headers: authHeaders(),
  });
  await parseResponse<null>(response);
}
