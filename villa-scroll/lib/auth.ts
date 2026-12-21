import crypto from "crypto";

export const SESSION_COOKIE_NAME = "dreamhomes_session";
export const OTP_COOKIE_NAME = "dreamhomes_otp";

/** 3 days of inactivity before automatic logout. */
export const SESSION_MAX_AGE_SEC = 3 * 24 * 60 * 60;
/** 10 minutes before a 6-digit verification code expires. */
export const OTP_MAX_AGE_SEC = 10 * 60;

export interface SessionPayload {
  email: string;
  name: string;
  lastActiveAt: number;
}

export interface OtpPayload {
  email: string;
  name: string;
  codeHash: string;
  expiresAt: number;
}

function getSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.RESEND_API_KEY ||
    "dreamhomes-dev-fallback-secret-change-in-production"
  );
}

export function hashOtpCode(email: string, code: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(`${email.toLowerCase().trim()}:${code.trim()}`)
    .digest("hex");
}

export function generateSixDigitCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function signPayload<T extends object>(payload: T): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyPayload<T>(token: string | undefined): T | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getCookieOptions(maxAgeSec: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSec,
  };
}
