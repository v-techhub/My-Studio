"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  forgotPasswordAction,
  verifyRecoveryCodeAction,
} from "@/features/auth/actions";
import {
  forgotPasswordSchema,
  verifyRecoveryCodeSchema,
} from "@/features/auth/schemas";
import { AuthCard } from "./auth-card";
import { AuthToast, type AuthToastMessage } from "./auth-toast";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [stage, setStage] = React.useState<"email" | "code">("email");
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [shakeKey, setShakeKey] = React.useState(0);
  const [toast, setToast] = React.useState<AuthToastMessage | null>(null);

  const triggerError = React.useCallback((text: string) => {
    setToast({ id: Date.now(), type: "error", text });
    setShakeKey((k) => k + 1);
  }, []);

  const triggerSuccess = React.useCallback((text: string) => {
    setToast({ id: Date.now(), type: "success", text });
  }, []);

  const handleSendCode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      triggerError(
        parsed.error.issues[0]?.message ?? "Please enter a valid email."
      );
      return;
    }

    const formData = new FormData();
    formData.set("email", parsed.data.email);

    setPending(true);
    const result = await forgotPasswordAction(formData);
    setPending(false);

    if (result.error) {
      triggerError(result.error);
      return;
    }

    if (result.ok) {
      triggerSuccess(result.message ?? "Code Sent! Check your email.");
      setStage("code");
    }
  };

  const handleResend = async () => {
    const formData = new FormData();
    formData.set("email", email);
    setPending(true);
    const result = await forgotPasswordAction(formData);
    setPending(false);

    if (result.error) {
      triggerError(result.error);
      return;
    }
    triggerSuccess("Code Resent! Check your email.");
  };

  const handleVerifyCode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = code.replace(/\s+/g, "");
    const parsed = verifyRecoveryCodeSchema.safeParse({ email, code: cleaned });
    if (!parsed.success) {
      triggerError(
        parsed.error.issues[0]?.message ?? "Invalid code. Please try again."
      );
      return;
    }

    const formData = new FormData();
    formData.set("email", parsed.data.email);
    formData.set("code", parsed.data.code);

    setPending(true);
    const result = await verifyRecoveryCodeAction(formData);
    setPending(false);

    if (result.error) {
      triggerError(result.error);
      return;
    }

    if (result.ok) {
      triggerSuccess(result.message ?? "Code Verified! Redirecting...");
      setTimeout(() => {
        router.push(result.redirectTo ?? "/auth/update-password");
      }, 800);
    }
  };

  return (
    <>
      <AuthToast toast={toast} />

      {stage === "email" ? (
        <AuthCard
          key="stage-email"
          title="Reset Password"
          subtitle="Enter your email for the verification code"
          shakeKey={shakeKey}
        >
          <form onSubmit={handleSendCode} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="reset-email"
                className="block text-[10.5px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400"
              >
                Email
              </label>
              <input
                id="reset-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
            </div>

            <button
              type="submit"
              disabled={pending}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 text-xs font-medium text-white shadow-xs transition hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 cursor-pointer"
            >
              {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{pending ? "Sending..." : "Send Code"}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-zinc-500 dark:text-zinc-400">
            Remember your password?{" "}
            <Link
              href="/login"
              className="font-medium text-blue-600 transition hover:text-blue-700 dark:text-blue-400"
            >
              Back to Login
            </Link>
          </p>
        </AuthCard>
      ) : (
        <AuthCard
          key="stage-code"
          title="Enter Code"
          subtitle="We sent a 6-digit code to your email"
          shakeKey={shakeKey}
        >
          <form onSubmit={handleVerifyCode} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="recovery-code"
                className="block text-[10.5px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400"
              >
                Verification Code
              </label>
              <input
                id="recovery-code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="0 0 0 0 0 0"
                className="h-11 w-full rounded-lg border border-zinc-200 bg-white px-4 text-center font-mono text-base font-medium tracking-[0.55em] text-zinc-900 placeholder:text-zinc-400 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
            </div>

            <button
              type="submit"
              disabled={pending}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 text-xs font-medium text-white shadow-xs transition hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 cursor-pointer"
            >
              {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{pending ? "Verifying..." : "Verify"}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-zinc-500 dark:text-zinc-400">
            Didn&apos;t receive code?{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={pending}
              className="font-medium text-blue-600 transition hover:text-blue-700 disabled:opacity-50 dark:text-blue-400 cursor-pointer"
            >
              Resend
            </button>
          </p>
        </AuthCard>
      )}
    </>
  );
}
