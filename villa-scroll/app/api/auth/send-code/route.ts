import { NextResponse } from "next/server";
import {
  generateSixDigitCode,
  getCookieOptions,
  hashOtpCode,
  OTP_COOKIE_NAME,
  OTP_MAX_AGE_SEC,
  signPayload,
  type OtpPayload,
} from "@/lib/auth";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildOtpEmailHtml(name: string, code: string): string {
  const safeName = escapeHtml(name || "Guest");
  const spaced = code.split("").join("&nbsp;&nbsp;");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="dark only" />
    <title>DreamHOMES Verification Code</title>
  </head>
  <body style="margin:0;padding:0;background-color:#050505;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#050505;padding:40px 14px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:520px;background-color:#0d0d0d;border:1px solid #2e291c;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="height:2px;background:linear-gradient(90deg,rgba(253,230,138,0) 0%,#f5dfa0 50%,rgba(253,230,138,0) 100%);font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:36px 32px;text-align:center;">
                <p style="margin:0 0 24px 0;color:#ffffff;font-size:13px;font-weight:600;letter-spacing:0.28em;">DreamHOMES</p>
                <p style="margin:0 0 8px 0;color:#c9b478;font-size:10px;letter-spacing:0.3em;text-transform:uppercase;">Verification Code</p>
                <h1 style="margin:0 0 12px 0;color:#ffffff;font-size:24px;font-weight:300;">Welcome, ${safeName}</h1>
                <p style="margin:0 0 28px 0;color:#a3a3a3;font-size:13px;line-height:1.6;">Enter this 6-digit code to unlock your private DreamHOMES access. This code expires in 10 minutes.</p>

                <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:0 auto 28px auto;background-color:#15120a;border:1px solid #4a3f22;border-radius:14px;">
                  <tr>
                    <td style="padding:20px 32px;color:#f5dfa0;font-size:32px;font-weight:500;letter-spacing:0.18em;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;">
                      ${spaced}
                    </td>
                  </tr>
                </table>

                <p style="margin:0;color:#6e6e6e;font-size:11px;line-height:1.6;">If you didn't request this code, you can safely ignore this email.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;border-top:1px solid #1e1e1e;background-color:#0a0a0a;text-align:center;color:#525252;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;">
                DreamHOMES · Private Architectural Residence
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; name?: string };
    const email = body.email?.trim().toLowerCase() ?? "";
    const name = body.name?.trim() || "Guest";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      return NextResponse.json(
        { error: "Verification email service is not configured yet." },
        { status: 503 }
      );
    }

    const code = generateSixDigitCode();
    const fromEmail =
      process.env.RESEND_FROM_EMAIL || "DreamHOMES <onboarding@resend.dev>";

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [email],
        subject: `${code} is your DreamHOMES verification code`,
        text: `Welcome to DreamHOMES, ${name}.\n\nYour 6-digit verification code is: ${code}\n\nThis code expires in 10 minutes.`,
        html: buildOtpEmailHtml(name, code),
      }),
    });

    if (!resendResponse.ok) {
      const details = (await resendResponse.json().catch(() => null)) as {
        message?: string;
      } | null;
      const msg = details?.message ?? "";
      if (/verify a domain|testing emails|only send/i.test(msg)) {
        return NextResponse.json(
          {
            error:
              "Resend free test mode can only deliver codes to your verified owner Gmail until you add a custom domain in Resend.",
          },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { error: msg || "Could not send verification code. Please try again." },
        { status: 502 }
      );
    }

    const payload: OtpPayload = {
      email,
      name,
      codeHash: hashOtpCode(email, code),
      expiresAt: Date.now() + OTP_MAX_AGE_SEC * 1000,
    };

    const response = NextResponse.json({ success: true, email });
    response.cookies.set(
      OTP_COOKIE_NAME,
      signPayload(payload),
      getCookieOptions(OTP_MAX_AGE_SEC)
    );
    return response;
  } catch (error) {
    console.error("send-code error:", error);
    return NextResponse.json(
      { error: "Unable to send verification code right now." },
      { status: 500 }
    );
  }
}
