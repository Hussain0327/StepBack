import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthRuntimeStatus, type AuthProviderId } from "@/lib/auth-runtime";

type AuthRouteHandlers = {
  GET: (req: Request) => Promise<Response>;
  POST: (req: Request) => Promise<Response>;
};

type MiddlewareHandler = (request: NextRequest) => Response | Promise<Response | undefined> | undefined;
type AuthMethod = (...args: unknown[]) => unknown;

export const authRuntimeStatus = getAuthRuntimeStatus();

function resolveProviders(providerIds: AuthProviderId[]) {
  const providers = [];
  if (providerIds.includes("google")) providers.push(Google);
  if (providerIds.includes("github")) providers.push(GitHub);
  return providers;
}

let handlers: AuthRouteHandlers | null = null;
let nextAuthMiddleware: MiddlewareHandler | null = null;

/* next-auth v5 internal types aren't portable with composite tsconfig.
   Explicit `unknown`-based aliases avoid fragile exported inferred types. */
let auth: AuthMethod = () => null;
let signIn: AuthMethod = async () => {
  throw new Error("Auth.js is not configured. Set env vars in apps/web/.env.");
};
let signOut: AuthMethod = async () => {
  throw new Error("Auth.js is not configured. Set env vars in apps/web/.env.");
};

if (authRuntimeStatus.enabled) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result: any = NextAuth({
    providers: resolveProviders(authRuntimeStatus.configuredProviders),
    session: { strategy: "jwt" },
    pages: {
      signIn: "/",
    },
    callbacks: {
      authorized({ auth: session, request }) {
        const isProtected =
          request.nextUrl.pathname.startsWith("/intake") ||
          request.nextUrl.pathname.startsWith("/session");
        if (isProtected && !session?.user) return false;
        return true;
      },
    },
  });

  handlers = result.handlers as AuthRouteHandlers;
  auth = result.auth as AuthMethod;
  signIn = result.signIn as AuthMethod;
  signOut = result.signOut as AuthMethod;
  nextAuthMiddleware = result.auth as MiddlewareHandler;
}

function redirectToSetup(request: NextRequest) {
  const redirectUrl = new URL("/", request.url);
  redirectUrl.searchParams.set("auth", "setup-required");
  redirectUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(redirectUrl);
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isProtected = pathname.startsWith("/intake") || pathname.startsWith("/session");
  if (!isProtected) return NextResponse.next();

  if (!authRuntimeStatus.enabled || !nextAuthMiddleware) {
    return redirectToSetup(request);
  }

  return nextAuthMiddleware(request);
}

export { handlers, auth, signIn, signOut };
