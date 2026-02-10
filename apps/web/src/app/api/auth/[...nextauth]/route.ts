import { NextResponse } from "next/server";
import { authRuntimeStatus, handlers } from "@/lib/auth";

function getAuthAction(request: Request): string {
  const pathname = new URL(request.url).pathname;
  const authPath = pathname.split("/api/auth/")[1] ?? "";
  return authPath.split("/")[0] ?? "";
}

function setupUrl(request: Request): string {
  const url = new URL("/", request.url);
  url.searchParams.set("auth", "setup-required");
  return url.toString();
}

function degradedAuthPayload() {
  return {
    error: "auth_not_configured",
    message:
      "Auth.js is not configured. Set AUTH_SECRET and at least one OAuth provider in apps/web/.env.",
    configuredProviders: authRuntimeStatus.configuredProviders,
    missing: authRuntimeStatus.missing,
  };
}

function degradedGet(request: Request): Response {
  const action = getAuthAction(request);

  if (action === "session") {
    return NextResponse.json(null);
  }
  if (action === "providers") {
    return NextResponse.json({});
  }
  if (action === "csrf") {
    return NextResponse.json({ csrfToken: "" });
  }
  if (action === "signin" || action === "error" || action === "verify-request") {
    return NextResponse.redirect(setupUrl(request));
  }

  return NextResponse.json(degradedAuthPayload(), { status: 503 });
}

function degradedPost(request: Request): Response {
  const action = getAuthAction(request);

  if (action === "signin" || action === "signout" || action === "callback") {
    return NextResponse.json({ url: setupUrl(request) });
  }
  if (action === "session") {
    return NextResponse.json(null);
  }

  return NextResponse.json(degradedAuthPayload(), { status: 503 });
}

export async function GET(request: Request): Promise<Response> {
  if (authRuntimeStatus.enabled && handlers) {
    return handlers.GET(request);
  }
  return degradedGet(request);
}

export async function POST(request: Request): Promise<Response> {
  if (authRuntimeStatus.enabled && handlers) {
    return handlers.POST(request);
  }
  return degradedPost(request);
}
