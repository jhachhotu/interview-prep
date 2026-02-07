import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export default async function proxy(req: NextRequest) {
  const isAuthPage = req.nextUrl.pathname.startsWith("/login") || req.nextUrl.pathname.startsWith("/signup")
  const isProtectedRoute = req.nextUrl.pathname.startsWith("/dashboard") || req.nextUrl.pathname.startsWith("/interview")
  const isHomePage = req.nextUrl.pathname === "/"
  const isApiRoute = req.nextUrl.pathname.startsWith("/api")

  // Skip middleware for API routes
  if (isApiRoute || isHomePage) {
    return NextResponse.next()
  }

  // Check for session token (try all possible cookie names)
  const cookies = req.cookies
  const hasSession = cookies.get("authjs.session-token") || 
                     cookies.get("__Secure-authjs.session-token") ||
                     cookies.get("next-auth.session-token") ||
                     cookies.get("__Secure-next-auth.session-token")

  // Redirect authenticated users away from auth pages
  if (isAuthPage && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", req.url))
  }

  // Redirect unauthenticated users from protected routes
  if (isProtectedRoute && !hasSession) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
