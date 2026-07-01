import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  /** 本地 / Docker 前端容器：/api/v1 由 app/api/v1/[...path]/route.ts 转发到 Spring Boot */
  async rewrites() {
    return [];
  },
};

export default nextConfig;
