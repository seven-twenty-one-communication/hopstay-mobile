import React, { useEffect, useState } from "react";
import { CheckSquare, ShieldCheck, Square, X } from "lucide-react";
import { FALLBACK_HERO_SLIDES } from "../data/assets";

export function WelcomeAuthScreen({
  onAuthenticated,
  onContinueAsGuest,
  onClose,
}: {
  onAuthenticated: (phoneDigits: string) => void;
  onContinueAsGuest: () => void;
  onClose?: () => void;
}) {
  const [heroIndex, setHeroIndex] = useState(0);
  const [phoneDigits, setPhoneDigits] = useState("");
  const [step, setStep] = useState<"PHONE" | "OTP">("PHONE");
  const [otp, setOtp] = useState("");
  const [consent, setConsent] = useState(true);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroIndex((i) => (i + 1) % FALLBACK_HERO_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const t = window.setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendSeconds]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      setError("Enter a valid 10-digit Indian mobile number starting with 6–9.");
      return;
    }
    setError(null);
    setStep("OTP");
    setResendSeconds(30);
    setOtp("");
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setError("Please accept the Terms & Privacy Policy to continue.");
      return;
    }
    if (!/^\d{4}(\d{2})?$/.test(otp)) {
      setError("Enter a valid 4-digit or 6-digit OTP code.");
      return;
    }
    setError(null);
    onAuthenticated(phoneDigits);
  };

  return (
    <div className="min-h-full w-full bg-[#FBF9F6] pb-10">
      {/* Full-bleed sunlit destination hero crossfade */}
      <div className="relative h-[300px] w-full overflow-hidden bg-[#1B1C1A] @min-[640px]:h-[340px]">
        {FALLBACK_HERO_SLIDES.map((slide, idx) => (
          <img
            key={slide.label}
            src={slide.image}
            alt={slide.label}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              idx === heroIndex ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(27,28,26,0.82) 0%, rgba(27,28,26,0.28) 55%, rgba(27,28,26,0.25) 100%)",
          }}
        />

        <div className="relative mx-auto flex h-full w-full max-w-[520px] flex-col justify-between p-5 text-white">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/92 px-3 py-1.5 text-[#1B1C1A] shadow-hop-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#A6331B] font-display text-xs font-bold text-white">
                H
              </span>
              <span className="font-display text-sm font-bold">Hopstay</span>
            </div>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close sign in"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
              >
                <X className="h-5 w-5" />
              </button>
            ) : null}
          </div>

          <div className="pb-6">
            <p className="text-xs font-medium text-white/85">
              {FALLBACK_HERO_SLIDES[heroIndex]?.label}
            </p>
            <h1 className="mt-1 font-display text-[32px] font-bold leading-tight text-white">
              Welcome to Hopstay
            </h1>
            <p className="mt-1 text-[15px] text-white/90">Stay · Explore · Ride</p>
          </div>
        </div>
      </div>

      {/* Overlapping Auth Card (maxWidth 520px) */}
      <div className="relative mx-auto -mt-8 w-full max-w-[520px] px-4">
        <div className="rounded-[20px] border border-[#E0BFB9] bg-white p-6 shadow-hop-md">
          {step === "PHONE" ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#1B1C1A]">
                  Sign in with phone
                </h2>
                <p className="mt-1 text-sm text-[#58413C]">
                  One login for Traveller bookings and Partner mode.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="flex h-12 shrink-0 items-center rounded-[12px] border border-[#E0BFB9] bg-[#F5F3F0] px-3 font-mono-tabular text-sm font-semibold text-[#1B1C1A]">
                  IN +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phoneDigits}
                  onChange={(e) => setPhoneDigits(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="98765 43210"
                  aria-label="10-digit Indian mobile number"
                  data-testid="auth-phone-input"
                  className="h-12 w-full rounded-[12px] border border-[#E0BFB9] bg-[#FBF9F6] px-4 font-mono-tabular text-base text-[#1B1C1A] outline-none focus:border-[#A6331B]"
                />
              </div>

              {error ? (
                <p className="rounded-[10px] bg-[#FFDAD6] px-3 py-2 text-xs font-medium text-[#BA1A1A]">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                data-testid="auth-send-otp"
                className="min-h-[48px] w-full rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#C84B31]"
              >
                Continue with Phone
              </button>

              <button
                type="button"
                onClick={onContinueAsGuest}
                data-testid="auth-continue-guest"
                className="min-h-[48px] w-full rounded-full border border-[#E0BFB9] bg-white px-6 text-sm font-semibold text-[#A6331B] transition-colors hover:bg-[#F5F3F0]"
              >
                Continue as Guest
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#1B1C1A]">Enter OTP</h2>
                  <p className="mt-1 text-sm text-[#58413C]">
                    Code sent to <span className="font-mono-tabular">+91 {phoneDigits}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStep("PHONE");
                    setError(null);
                  }}
                  className="min-h-[40px] px-2 text-sm font-semibold text-[#A6331B]"
                >
                  Edit
                </button>
              </div>

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                aria-label="4 or 6 digit OTP"
                data-testid="auth-otp-input"
                autoFocus
                className="h-14 w-full rounded-[12px] border border-[#A6331B] bg-[#FBF9F6] text-center font-mono-tabular text-2xl font-bold tracking-[0.35em] text-[#1B1C1A] outline-none"
              />

              <div className="flex items-center justify-between text-xs text-[#58413C]">
                <span>Local preview accepts any 4 or 6 digits</span>
                {resendSeconds > 0 ? (
                  <span className="font-mono-tabular">Resend in {resendSeconds}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setResendSeconds(30)}
                    className="font-semibold text-[#A6331B]"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setConsent((c) => !c)}
                role="checkbox"
                aria-checked={consent}
                className="flex min-h-[44px] w-full items-center gap-2.5 text-left text-xs text-[#58413C]"
              >
                {consent ? (
                  <CheckSquare className="h-5 w-5 shrink-0 text-[#A6331B]" />
                ) : (
                  <Square className="h-5 w-5 shrink-0 text-[#8C716B]" />
                )}
                <span>I agree to the Hopstay Terms of Service and Privacy Policy.</span>
              </button>

              {error ? (
                <p className="rounded-[10px] bg-[#FFDAD6] px-3 py-2 text-xs font-medium text-[#BA1A1A]">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                data-testid="auth-verify-otp"
                className="min-h-[48px] w-full rounded-full bg-[#A6331B] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#C84B31]"
              >
                Verify & continue
              </button>
            </form>
          )}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 rounded-[12px] bg-[#AEEECB]/70 px-4 py-3 text-center text-xs font-semibold text-[#316E52]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>No mandatory Aadhaar or PAN KYC to browse or register.</span>
        </div>
      </div>
    </div>
  );
}
