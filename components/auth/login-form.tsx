"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { signInAction } from "@/features/auth/actions";
import { signInSchema } from "@/features/auth/schemas";
import { AuthCard } from "./auth-card";
import { AuthToast, type AuthToastMessage } from "./auth-toast";
import { GoogleButton } from "./google-button";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/dashboard";
  const prefillEmail = searchParams.get("email") ?? "";
  const callbackError = searchParams.get("error");

  const [pending, setPending] = React.useState(false);
  const [shakeKey, setShakeKey] = React.useState(0);
  const [toast, setToast] = React.useState<AuthToastMessage | null>(() => {
    if (callbackError === "auth_callback_failed") {
      return {
        id: 1,
        type: "error",
        text: "Authentication link expired or invalid. Please sign in again.",
      };
    }
    if (callbackError === "missing_config") {
      return {
        id: 1,
        type: "error",
        text: "Supabase environment variables are not configured yet.",
      };
    }
    return null;
  });

  const triggerError = React.useCallback((text: string) => {
    setToast({ id: Date.now(), type: "error", text });
    setShakeKey((k) => k + 1);
  }, []);

  const triggerSuccess = React.useCallback((text: string) => {
    setToast({ id: Date.now(), type: "success", text });
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const parsed = signInSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
      next: nextPath,
    });

    if (!parsed.success) {
      triggerError(
        parsed.error.issues[0]?.message ?? "Invalid email or password"
      );
      return;
    }

    setPending(true);
    const result = await signInAction(formData);
    setPending(false);

    if (result.error) {
      triggerError(result.error);
      return;
    }

    if (result.ok) {
      triggerSuccess(result.message ?? "Login Successful! Redirecting...");
      setTimeout(() => {
        router.push(result.redirectTo ?? "/dashboard");
        router.refresh();
      }, 800);
    }
  };

  return (
    <>
      <AuthToast toast={toast} />

      <AuthCard
        showLogo
        title="Welcome back"
        subtitle="Enter your credentials to access your account"
        shakeKey={shakeKey}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <input type="hidden" name="next" value={nextPath} />

          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-[10.5px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={prefillEmail}
              placeholder="name@company.com"
              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-[10.5px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[11px] font-medium text-blue-600 transition hover:text-blue-700 dark:text-blue-400"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 text-xs font-medium text-white shadow-xs transition hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 cursor-pointer"
          >
            {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{pending ? "Signing in..." : "Sign in"}</span>
          </button>
        </form>

        <div className="my-5 text-center text-[11px] text-zinc-400">
          Or continue with
        </div>

        <GoogleButton nextPath={nextPath} onError={triggerError} />

        <p className="mt-5 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Don&apos;t have an account?{" "}
          <Link
            href={
              nextPath !== "/dashboard"
                ? `/signup?next=${encodeURIComponent(nextPath)}${prefillEmail ? `&email=${encodeURIComponent(prefillEmail)}` : ""}`
                : "/signup"
            }
            className="font-medium text-blue-600 transition hover:text-blue-700 dark:text-blue-400"
          >
            Sign up
          </Link>
        </p>
      </AuthCard>
    </>
  );
}
