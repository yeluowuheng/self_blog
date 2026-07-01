import { NextRequest, NextResponse } from "next/server";

const backend =
  process.env.BACKEND_INTERNAL_URL ??
  process.env.BACKEND_URL ??
  "http://localhost:8080";

async function proxyRequest(
  request: NextRequest,
  params: { path: string[] }
) {
  const path = params.path.join("/");
  const target = `${backend}/api/v1/${path}${request.nextUrl.search}`;

  const headers = new Headers();
  headers.set("Accept", "application/json");

  const contentType = request.headers.get("content-type");
  if (contentType) {
    headers.set("Content-Type", contentType);
  }

  const authorization = request.headers.get("authorization");
  if (authorization) {
    headers.set("Authorization", authorization);
  }

  const clientIp =
    request.headers.get("x-forwarded-for") ??
    request.headers.get("x-real-ip") ??
    "127.0.0.1";
  headers.set("X-Forwarded-For", clientIp);

  const init: RequestInit = {
    method: request.method,
    headers,
    cache: "no-store",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.text();
  }

  try {
    const response = await fetch(target, init);
    const body = await response.text();

    return new NextResponse(body, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") ?? "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { code: 503, message: "无法连接后端，请确认 Spring Boot 已在 8080 端口运行", data: null },
      { status: 503 }
    );
  }
}

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, await context.params);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, await context.params);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, await context.params);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, await context.params);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, await context.params);
}
