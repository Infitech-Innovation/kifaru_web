// middleware.ts
import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PATHS = ["/login", "/signin", "/signup", "/forgot-password", "/reset-password", "/about", "/contact", "/property", "/"];

interface PersistedAuthState {
    user: { role?: string } | null;
    access: string | null;
}

function getAuthFromCookies(request: NextRequest): PersistedAuthState | null {
    const raw = request.cookies.get("auth-store")?.value;
    if (!raw) return null;
    try {
        const parsed = JSON.parse(decodeURIComponent(raw));
        // Zustand persist wraps state under a "state" key
        return parsed?.state ?? null;
    } catch {
        return null;
    }
}

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // 1. Always allow public paths through
    if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
        return NextResponse.next();
    }

    const auth = getAuthFromCookies(request);

    // 2. Not authenticated → send to login
    if (!auth?.user || !auth.access) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
    }

    // 3. Authenticated but not admin → send to home
    if (pathname.startsWith("/admin") && auth.user.role !== "admin") {
        return NextResponse.redirect(new URL("/", request.url));
    }

    // User routes
    if (pathname.startsWith("/profile")) {
        if (auth.user.role === "admin") {
            return NextResponse.redirect(new URL("/admin", request.url));
        }
    }

    // 5. All checks passed
    return NextResponse.next();
}

export const config = {
    matcher: [
        // Protect all paths except Next.js internals and static files
        "/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)",
    ],
};
