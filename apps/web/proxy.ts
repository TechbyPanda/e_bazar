import { NextResponse, type NextRequest } from "next/server";
import { refreshSession } from "@/features/auth/refreshSession";
import { ACCESS_COOKIE, REFRESH_COOKIE, toSessionCookies } from "@/lib/session";

// Runs before every page and Server Action. When the short-lived access token has run out, it gets a new pair with the
// refresh token. It has to happen here: a page can't set cookies while it renders.
export async function proxy(request: NextRequest) {
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken || request.cookies.has(ACCESS_COOKIE)) return NextResponse.next();

  const result = await refreshSession(refreshToken);
  // The API didn't answer. Keep the cookies: the next request tries again.
  if (result.status === "failed") return NextResponse.next();

  if (result.status === "ended") {
    request.cookies.delete(REFRESH_COOKIE);
    const response = NextResponse.next({ request });
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  // Twice: on the request for the page that renders now, on the response for the browser.
  const cookies = toSessionCookies(result.tokens);
  for (const { name, value } of cookies) request.cookies.set(name, value);
  const response = NextResponse.next({ request });
  for (const cookie of cookies) response.cookies.set(cookie);
  return response;
}

export const config = {
  // Everything except files, which look the same for everyone.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
