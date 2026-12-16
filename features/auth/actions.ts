"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl, getSupabaseEnv } from "@/lib/supabase/env";
import {
  signInSchema,
  signUpSchema,
  forgotPasswordSchema,
  verifyRecoveryCodeSchema,
  updatePasswordSchema,
} from "./schemas";

export type AuthActionResult = {
  ok?: boolean;
  error?: string;
  message?: string;
  redirectTo?: string;
};

function sanitizeNextPath(raw?: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/dashboard";
  }
  return raw;
}

async function resolveOrigin(): Promise<string> {
  const hdrs = await headers();
  const origin = hdrs.get("origin");
  if (origin && /^https?:\/\//i.test(origin)) {
    return origin.replace(/\/+$/, "");
  }
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host");
  if (host) {
    const proto =
      hdrs.get("x-forwarded-proto") ??
      (host.startsWith("localhost") || host.startsWith("127.0.0.1")
        ? "http"
        : "https");
    return `${proto}://${host}`;
  }
  return getSiteUrl().replace(/\/+$/, "");
}

export async function signInAction(formData: FormData): Promise<AuthActionResult> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid email or password" };
  }

  if (!getSupabaseEnv().isConfigured) {
    return {
      error: "Supabase is not configured yet. Add your keys to .env.local.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: "Invalid email or password" };
  }

  return {
    ok: true,
    message: "Login Successful! Redirecting...",
    redirectTo: sanitizeNextPath(parsed.data.next),
  };
}

export async function signUpAction(formData: FormData): Promise<AuthActionResult> {
  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check your details." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return {
      error: "Supabase is not configured yet. Add your keys to .env.local.",
    };
  }

  const supabase = await createClient();
  const siteUrl = await resolveOrigin();
  const safeNext = sanitizeNextPath(parsed.data.next);

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
      },
      emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(safeNext)}`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.session) {
    return {
      ok: true,
      message: "Account Created! Redirecting...",
      redirectTo: safeNext,
    };
  }

  return {
    ok: true,
    message: "Account created! Check your email to confirm.",
  };
}

export async function forgotPasswordAction(
  formData: FormData
): Promise<AuthActionResult> {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please enter a valid email." };
  }

  if (!getSupabaseEnv().isConfigured) {
    return {
      error: "Supabase is not configured yet. Add your keys to .env.local.",
    };
  }

  const supabase = await createClient();
  const siteUrl = await resolveOrigin();

  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${siteUrl}/auth/callback?next=/auth/update-password`,
    }
  );

  if (error) {
    return { error: error.message };
  }

  return {
    ok: true,
    message: "Code Sent! Check your email.",
  };
}

export async function verifyRecoveryCodeAction(
  formData: FormData
): Promise<AuthActionResult> {
  const parsed = verifyRecoveryCodeSchema.safeParse({
    email: formData.get("email"),
    code: formData.get("code"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid code. Please try again.",
    };
  }

  if (!getSupabaseEnv().isConfigured) {
    return {
      error: "Supabase is not configured yet. Add your keys to .env.local.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    email: parsed.data.email,
    token: parsed.data.code,
    type: "recovery",
  });

  if (error) {
    return { error: "Invalid code. Please try again." };
  }

  return {
    ok: true,
    message: "Code Verified! Redirecting...",
    redirectTo: "/auth/update-password",
  };
}

export async function updatePasswordAction(
  formData: FormData
): Promise<AuthActionResult> {
  const parsed = updatePasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Passwords don't match" };
  }

  if (!getSupabaseEnv().isConfigured) {
    return {
      error: "Supabase is not configured yet. Add your keys to .env.local.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  return {
    ok: true,
    message: "Password Updated! Redirecting to login...",
    redirectTo: "/login",
  };
}

export async function signInWithGoogleAction(nextPath?: string) {
  if (!getSupabaseEnv().isConfigured) {
    return {
      error: "Supabase is not configured yet. Add your keys to .env.local.",
    };
  }

  const supabase = await createClient();
  const siteUrl = await resolveOrigin();
  const safeNext = sanitizeNextPath(nextPath);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(safeNext)}`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.url) {
    redirect(data.url);
  }

  return { error: "Could not start Google sign-in." };
}

export async function signOutAction() {
  if (getSupabaseEnv().isConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}
