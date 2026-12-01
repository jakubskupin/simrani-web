import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const path = request.nextUrl.pathname;

  // /studio: draft stažený z produkce 1. 12. 2026 (Jakub). Kód zůstává, běží jen lokálně;
  // 404 na simrani.cz i na všech adresách Vercelu, včetně videí a obrázků v public/studio.
  // Znovu zapnout = smazat tenhle blok a "/studio" z matcheru.
  if (path === "/studio" || path.startsWith("/studio/")) {
    if (!host.includes("localhost")) {
      return new NextResponse("Not Found", { status: 404 });
    }
    return NextResponse.next();
  }

  // /brand only accessible on Vercel preview URL and localhost, not on public domain
  if (
    !host.includes("vercel.app") &&
    !host.includes("localhost")
  ) {
    return new NextResponse("Not Found", { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/brand", "/brand/:path*", "/studio", "/studio/:path*"],
};
