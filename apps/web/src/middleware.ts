export { middleware } from "@/lib/auth";

export const config = {
  matcher: ["/intake/:path*", "/session/:path*"],
};
