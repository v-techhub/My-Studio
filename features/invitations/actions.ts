"use server";

import crypto from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl, getSupabaseEnv } from "@/lib/supabase/env";
import { requireUser } from "@/lib/dal/auth";
import { notifyClientInvitation } from "@/lib/email/notifications";
import { createInvitationSchema } from "./schemas";
import type { ProjectInvitationItem } from "@/lib/dal/invitations";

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

export async function createInvitationAction(input: {
  projectId: string;
  email: string;
}): Promise<{
  ok?: boolean;
  error?: string;
  inviteUrl?: string;
  emailSent?: boolean;
  invitation?: ProjectInvitationItem;
}> {
  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const parsed = createInvitationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please enter a valid email.",
    };
  }

  const user = await requireUser();
  const supabase = await createClient();

  // Revoke any existing active invite for this same email on this project
  await supabase
    .from("invitations")
    .update({ revoked_at: new Date().toISOString() })
    .eq("project_id", parsed.data.projectId)
    .ilike("email", parsed.data.email)
    .is("accepted_at", null)
    .is("revoked_at", null);

  // 256-bit cryptographically secure raw token; only its SHA-256 hash is stored
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = crypto
    .createHash("sha256")
    .update(rawToken, "utf8")
    .digest("hex");

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from("invitations")
    .insert({
      project_id: parsed.data.projectId,
      email: parsed.data.email,
      token_hash: tokenHash,
      invited_by: user.id,
      expires_at: expiresAt,
    })
    .select("id, project_id, email, expires_at, accepted_at, revoked_at, created_at")
    .single<Omit<ProjectInvitationItem, "isExpired">>();

  if (error || !data) {
    return {
      error:
        error?.message ||
        "Could not create invitation. Make sure you are the project owner.",
    };
  }

  const origin = await resolveOrigin();
  const inviteUrl = `${origin}/invite/${rawToken}`;

  const emailRes = await notifyClientInvitation({
    email: parsed.data.email,
    inviterName: user.fullName,
    projectId: parsed.data.projectId,
    inviteUrl,
  });

  revalidatePath(`/projects/${parsed.data.projectId}`);

  return {
    ok: true,
    inviteUrl,
    emailSent: emailRes.ok,
    invitation: {
      ...data,
      isExpired: false,
    },
  };
}

export async function revokeInvitationAction(
  projectId: string,
  invitationId: string
): Promise<{ ok?: boolean; error?: string }> {
  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  await requireUser();
  const supabase = await createClient();

  const { error } = await supabase
    .from("invitations")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", invitationId)
    .eq("project_id", projectId)
    .is("accepted_at", null);

  if (error) {
    return { error: error.message || "Failed to revoke invitation." };
  }

  revalidatePath(`/projects/${projectId}`);
  return { ok: true };
}

export async function acceptInvitationAction(token: string): Promise<{
  ok: boolean;
  projectId?: string;
  code?: string;
  message?: string;
}> {
  if (!getSupabaseEnv().isConfigured) {
    return { ok: false, message: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("accept_invitation", {
    p_token: token,
  });

  if (error) {
    return {
      ok: false,
      message: error.message || "Could not accept invitation.",
    };
  }

  const result = data as {
    ok?: boolean;
    project_id?: string;
    code?: string;
    message?: string;
  } | null;

  if (!result?.ok || !result.project_id) {
    return {
      ok: false,
      code: result?.code,
      message: result?.message ?? "Could not accept invitation.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/projects");
  revalidatePath(`/projects/${result.project_id}`);

  return {
    ok: true,
    projectId: result.project_id,
  };
}

export async function switchAccountForInviteAction(
  token: string,
  invitedEmail?: string
) {
  if (getSupabaseEnv().isConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  const params = new URLSearchParams({ next: `/invite/${token}` });
  if (invitedEmail) {
    params.set("email", invitedEmail);
  }
  redirect(`/login?${params.toString()}`);
}
