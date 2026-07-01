/** API 配置：生产环境留空 baseUrl，走 Caddy 同源 /api 反代 */
export const apiConfig = {
  baseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, ""),
  prefix: "/api/v1",
};

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${apiConfig.baseUrl}${apiConfig.prefix}${normalizedPath}`;
}
