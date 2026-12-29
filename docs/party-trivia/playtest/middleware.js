import { NextResponse } from "next/server";

/** TVs often fail a 307 from `/` to `/index.html`. Serve the game at `/`. */
export function middleware(request) {
  const { pathname } = request.nextUrl;
  if (pathname === "/" || pathname === "") {
    const url = request.nextUrl.clone();
    url.pathname = "/index.html";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = { matcher: "/" };
