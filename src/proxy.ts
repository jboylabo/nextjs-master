import { type NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/legacy-blog") {
    return NextResponse.redirect(new URL("/blog", request.url));
  }

  const response = NextResponse.next();
  response.headers.set("x-routing-example-path", request.nextUrl.pathname);
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
