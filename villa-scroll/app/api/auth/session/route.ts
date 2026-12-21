import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getCookieOptions,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SEC,
  signPayload,
  verifyPayload,
  type SessionPayload,
} from "@/lib/auth";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifyPayload<SessionPayload>(token);

  if (!session) {
    return NextResponse.json({ authenticated: false });
  }

  // Enforce 3-day inactivity logout.
  const inactiveMs = Date.now() - session.lastActiveAt;
  if (inactiveMs > SESSION_MAX_AGE_SEC * 1000) {
    const expired = NextResponse.json({ authenticated: false, expired: true });
    expired.cookies.delete(SESSION_COOKIE_NAME);
    return expired;
  }

  // Refresh the sliding 3-day inactivity window on every active visit.
  const refreshed: SessionPayload = {
    ...session,
    lastActiveAt: Date.now(),
  };

  const response = NextResponse.json({
    authenticated: true,
    user: {
      email: refreshed.email,
      name: refreshed.name,
    },
  });

  response.cookies.set(
    SESSION_COOKIE_NAME,
    signPayload(refreshed),
    getCookieOptions(SESSION_MAX_AGE_SEC)
  );
  return response;
}
