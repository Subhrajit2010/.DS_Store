"use client";

import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";

interface UserInfo {
  name: string;
  email: string;
}

export interface LoginGateProps {
  children: React.ReactNode;
}

export default function LoginGate({ children }: LoginGateProps) {
  const [authState, setAuthState] = useState<
    "checking" | "unauthenticated" | "authenticated"
  >("checking");
  const [step, setStep] = useState<"email" | "code">("email");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [user, setUser] = useState<UserInfo | null>(null);

  const digitRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Check active session (and enforce sliding 3-day inactivity logout on the server).
  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        const data = (await res.json()) as {
          authenticated?: boolean;
          expired?: boolean;
          user?: UserInfo;
        };
        if (!active) return;

        if (data.authenticated && data.user) {
          setUser(data.user);
          setAuthState("authenticated");
        } else {
          if (data.expired) {
            setNotice(
              "You were signed out after 3 days of inactivity. Please verify again."
            );
          }
          setAuthState("unauthenticated");
        }
      } catch {
        if (active) setAuthState("unauthenticated");
      }
    };
    void checkSession();
    return () => {
      active = false;
    };
  }, []);

  // Resend cooldown countdown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const sendCode = async (event?: FormEvent) => {
    event?.preventDefault();
    setError("");
    setNotice("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || "Guest",
          email: trimmedEmail,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
      } | null;

      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Could not send verification code.");
      }

      setStep("code");
      setDigits(["", "", "", "", "", ""]);
      setNotice(`We sent a 6-digit code to ${trimmedEmail}.`);
      setResendCooldown(30);
      window.setTimeout(() => digitRefs.current[0]?.focus(), 80);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send verification code right now."
      );
    } finally {
      setBusy(false);
    }
  };

  const verifyCode = async (rawCode?: string) => {
    const code = (rawCode ?? digits.join("")).replace(/\D/g, "");
    if (code.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }

    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
        user?: UserInfo;
      } | null;

      if (!res.ok || !data?.success || !data.user) {
        throw new Error(data?.error || "Invalid verification code.");
      }

      setUser(data.user);
      setAuthState("authenticated");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not verify code right now."
      );
      setDigits(["", "", "", "", "", ""]);
      window.setTimeout(() => digitRefs.current[0]?.focus(), 60);
    } finally {
      setBusy(false);
    }
  };

  const handleDigitChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    const next = [...digits];
    next[index] = cleaned.slice(-1);
    setDigits(next);
    setError("");

    if (index < 5) {
      digitRefs.current[index + 1]?.focus();
    } else if (next.every((d) => d.length === 1)) {
      void verifyCode(next.join(""));
    }
  };

  const handleDigitKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      digitRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((ch, idx) => {
      next[idx] = ch;
    });
    setDigits(next);
    if (pasted.length === 6) {
      void verifyCode(pasted);
    } else {
      digitRefs.current[Math.min(5, pasted.length)]?.focus();
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setStep("email");
    setDigits(["", "", "", "", "", ""]);
    setNotice("You have been signed out.");
    setAuthState("unauthenticated");
  };

  if (authState === "checking") {
    return (
      <div className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[#050505] text-white">
        <div className="flex items-center gap-3">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            className="text-amber-100/90"
            aria-hidden="true"
          >
            <rect
              x="2.5"
              y="2.5"
              width="19"
              height="19"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M2.5 14.5H15.5V21.5"
              stroke="currentColor"
              strokeWidth="1"
            />
            <circle cx="17.5" cy="7.5" r="1.5" fill="currentColor" />
          </svg>
          <span className="text-[12px] font-medium tracking-[0.28em] text-white">
            DreamHOMES
          </span>
        </div>
        <div className="mt-6 h-px w-28 overflow-hidden bg-white/15">
          <div className="h-full w-1/2 animate-pulse bg-amber-100" />
        </div>
      </div>
    );
  }

  if (authState === "authenticated") {
    return (
      <div className="relative">
        {children}
        {/* Subtle signed-in session badge at the very bottom footer edge */}
        {user && (
          <div className="relative z-20 flex flex-wrap items-center justify-center gap-3 border-t border-white/5 bg-[#050505] px-4 py-3 text-[10px] text-white/40">
            <span>
              Signed in as{" "}
              <span className="text-white/70">{user.name || user.email}</span>{" "}
              · Auto sign-out after 3 days of inactivity
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-white/15 px-3 py-1 text-[9px] uppercase tracking-[0.2em] text-white/65 transition-colors hover:border-amber-100/40 hover:text-amber-100"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#050505] px-5 py-12 text-white">
      {/* Subtle twilight architectural backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage: "url('/frames/frame_0960.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "blur(14px) saturate(0.85)",
          transform: "scale(1.06)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-[#050505]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[28rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(253,230,138,0.28) 0%, rgba(253,230,138,0) 70%)",
        }}
      />

      {/* Luxury Login / 6-Digit Verification Card */}
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/12 border-t-amber-100/30 bg-[#0d0d0d]/90 p-7 shadow-[0_32px_90px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2.5">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              className="text-amber-100"
              aria-hidden="true"
            >
              <rect
                x="2.5"
                y="2.5"
                width="19"
                height="19"
                stroke="currentColor"
                strokeWidth="1"
              />
              <path
                d="M2.5 14.5H15.5V21.5"
                stroke="currentColor"
                strokeWidth="1"
              />
              <circle cx="17.5" cy="7.5" r="1.5" fill="currentColor" />
            </svg>
            <span className="text-[12px] font-medium tracking-[0.26em] text-white">
              DreamHOMES
            </span>
          </div>

          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.32em] text-amber-100/75">
            {step === "email" ? "Private Access" : "Verify Identity"}
          </p>
          <h1 className="mt-2 text-2xl font-light tracking-tight text-white sm:text-3xl">
            {step === "email" ? "Sign in to explore" : "Enter 6-digit code"}
          </h1>
          <p className="mt-2.5 text-xs leading-relaxed text-white/55 sm:text-[13px]">
            {step === "email"
              ? "Create or access your account with an instant verification code. Sessions stay active for 3 days."
              : "Check your inbox and enter the code below to unlock the residence."}
          </p>
        </div>

        {notice && (
          <div className="mt-5 rounded-xl border border-amber-100/25 bg-amber-100/[0.08] px-4 py-2.5 text-center text-[11px] leading-relaxed text-amber-100">
            {notice}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-center text-[11px] leading-relaxed text-rose-100"
          >
            {error}
          </div>
        )}

        {step === "email" ? (
          <form noValidate onSubmit={sendCode} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="login-name"
                className="mb-2 block text-[10px] uppercase tracking-[0.24em] text-white/55"
              >
                Full Name
              </label>
              <input
                id="login-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-white/12 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/30 transition-all duration-300 focus:border-amber-100/50 focus:outline-none focus:ring-1 focus:ring-amber-100/20"
              />
            </div>

            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-[10px] uppercase tracking-[0.24em] text-white/55"
              >
                Email Address *
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/12 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/30 transition-all duration-300 focus:border-amber-100/50 focus:outline-none focus:ring-1 focus:ring-amber-100/20"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="mt-2 inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-amber-100/30 bg-gradient-to-r from-amber-100 via-white to-amber-100 py-3.5 text-[11px] font-medium uppercase tracking-[0.26em] text-[#090909] shadow-[0_10px_32px_rgba(253,230,138,0.2)] transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_14px_40px_rgba(253,230,138,0.32)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {busy ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black/25 border-t-black" />
                  <span>Sending Code...</span>
                </>
              ) : (
                <>
                  <span>Send Verification Code</span>
                  <span aria-hidden="true">→</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="mt-7">
            <div className="flex justify-center gap-2 sm:gap-2.5">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    digitRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  aria-label={`Verification digit ${index + 1}`}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(index, e)}
                  onPaste={handlePaste}
                  className="h-12 w-10 rounded-xl border border-white/15 bg-black/55 text-center font-mono text-lg text-amber-100 transition-all duration-200 focus:border-amber-100 focus:outline-none focus:ring-1 focus:ring-amber-100/35 sm:h-14 sm:w-12 sm:text-xl"
                />
              ))}
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => void verifyCode()}
              className="mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-amber-100/30 bg-gradient-to-r from-amber-100 via-white to-amber-100 py-3.5 text-[11px] font-medium uppercase tracking-[0.26em] text-[#090909] shadow-[0_10px_32px_rgba(253,230,138,0.2)] transition-all duration-300 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {busy ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black/25 border-t-black" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Verify & Enter</span>
              )}
            </button>

            <div className="mt-5 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/45">
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setError("");
                  setNotice("");
                }}
                className="transition-colors hover:text-white"
              >
                ← Change Email
              </button>
              <button
                type="button"
                disabled={resendCooldown > 0 || busy}
                onClick={() => void sendCode()}
                className="transition-colors hover:text-amber-100 disabled:opacity-45"
              >
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend Code"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
