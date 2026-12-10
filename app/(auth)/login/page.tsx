import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in — MYStudio",
  description: "Sign in to your MYStudio workspace.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[440px] w-full max-w-[392px] animate-pulse rounded-2xl border border-zinc-200/80 bg-white/90" />
      }
    >
      <LoginForm />
    </Suspense>
  );
}
