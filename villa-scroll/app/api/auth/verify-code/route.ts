import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getCookieOptions,
  hashOtpCode,
  OTP_COOKIE_NAME,
  safeEqualHex,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SEC,
  signPayload,
  verifyPayload,
  type OtpPayload,
  type SessionPayload,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { code?: string };
    const code = (body.code ?? "").replace(/\D/g, "").slice(0, 6);

    if (code.length !== 6) {
      return NextResponse.json(
        { error: "Please enter all 6 digits of your verification code." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const otpToken = cookieStore.get(OTP_COOKIE_NAME)?.value;
    const otpPayload = verifyPayload<OtpPayload>(otpToken);

    if (!otpPayload || Date.now() > otpPayload.expiresAt) {
      return NextResponse.json(
        { error: "Your code has expired. Please request a new one." },
        { status: 401 }
      );
    }

    const expectedHash = hashOtpCode(otpPayload.email, code);
    if (!safeEqualHex(expectedHash, otpPayload.codeHash)) {
      return NextResponse.json(
        { error: "Incorrect verification code. Please check and try again." },
        { status: 401 }
      );
    }

    const sessionPayload: SessionPayload = {
      email: otpPayload.email,
      name: otpPayload.name,
      lastActiveAt: Date.now(),
    };

    const response = NextResponse.json({
      success: true,
      user: {
        email: sessionPayload.email,
        name: sessionPayload.name,
      },
    });

    response.cookies.set(
      SESSION_COOKIE_NAME,
      signPayload(sessionPayload),
      getCookieOptions(SESSION_MAX_AGE_SEC)
    );
    response.cookies.delete(OTP_COOKIE_NAME);
    return response;
  } catch (error) {
    console.error("verify-code error:", error);
    return NextResponse.json(
      { error: "Could not verify code right now. Please try again." },
      { status: 500 }
    );
  }
}
