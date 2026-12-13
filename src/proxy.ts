import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only (cookie present). Real check is requireUser() in pages/actions.
export function proxy(req: NextRequest) {
  if (!req.cookies.has("newsify_session")) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = { matcher: ["/admin/:path*"] };
