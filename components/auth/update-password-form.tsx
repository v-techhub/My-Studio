"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { updatePasswordAction } from "@/features/auth/actions";
import { updatePasswordSchema } from "@/features/auth/schemas";
import { AuthCard } from "./auth-card";
import { AuthToast, type AuthToastMessage } from "./auth-toast";

export function UpdatePasswordForm() {
  const router = useRouter();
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const parsed = updatePasswordSchema.safeParse({
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });

    if (!parsed.success) {
      triggerError(
        parsed.error.issues[0]?.message ?? "Passwords don't match"
      );
      return;
    }

    setPending(true);
    const result = await updatePasswordAction(formData);
    setPending(false);

    if (result.error) {
      triggerError(result.error);
      return;
    }

    if (result.ok) {
      triggerSuccess(
        result.message ?? "Password Updated! Redirecting to login..."
      );
      setTimeout(() => {
        router.push(result.redirectTo ?? "/login");
      }, 900);
    }
  };

  return (
    <>
      <AuthToast toast={toast} />

      <AuthCard
        title="Set New Password"
        subtitle="Create a strong password for your account"
        shakeKey={shakeKey}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="new-password"
              className="block text-[10.5px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400"
            >
              New Password
            </label>
            <input
              id="new-password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="confirm-password"
              className="block text-[10.5px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400"
            >
              Confirm Password
            </label>
            <input
              id="confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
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
            <span>{pending ? "Updating..." : "Update Password"}</span>
          </button>
        </form>
      </AuthCard>
    </>
  );
}
