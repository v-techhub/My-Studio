"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { sendTestNotificationEmail } from "@/lib/email/notifications";
import { isResendConfigured } from "@/lib/email/resend";
import {
  connectorUpdateSchema,
  generalSettingsSchema,
  mergeUserPreferences,
  preferencesUpdateSchema,
  type ConnectorUpdateInput,
  type GeneralSettingsInput,
  type PreferencesUpdateInput,
} from "./schemas";
import type {
  UserPreferences,
  WorkspaceConnectorsMap,
} from "@/types/database";

export interface SettingsActionResult {
  ok?: boolean;
  avatarUrl?: string | null;
  warning?: string;
  error?: string;
}

function revalidateSettingsPaths() {
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/projects");
  revalidatePath("/clients");
  revalidatePath("/");
}

export async function updateGeneralSettingsAction(
  input: GeneralSettingsInput
): Promise<SettingsActionResult> {
  const parsed = generalSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check your details.",
    };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { error: "Your session expired. Please sign in again." };
  }

  const { fullName, studioName, discipline, clientVolume, avatarUrl } =
    parsed.data;

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      discipline,
      client_volume: clientVolume,
      avatar_path: avatarUrl,
    })
    .eq("id", userId);

  if (profileError) {
    return { error: profileError.message };
  }

  const { data: memberRow } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle<{ workspace_id: string }>();

  if (memberRow?.workspace_id) {
    const { error: wsError } = await supabase
      .from("workspaces")
      .update({ name: studioName })
      .eq("id", memberRow.workspace_id);
    if (wsError) {
      return { error: wsError.message };
    }
  }

  revalidateSettingsPaths();
  return { ok: true, avatarUrl };
}

export async function uploadProfileAvatarAction(
  formData: FormData
): Promise<SettingsActionResult> {
  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please choose an image file." };
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ];
  if (!allowedTypes.includes(file.type)) {
    return { error: "Please upload a JPG, PNG, WebP, or GIF image." };
  }

  if (file.size > 5 * 1024 * 1024) {
    return { error: "Profile photo must be 5 MB or smaller." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { error: "Your session expired. Please sign in again." };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const safeExt = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext)
    ? ext
    : "png";
  const storagePath = `${userId}/avatar-${Date.now()}.${safeExt}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    return {
      error:
        uploadError.message.includes("Bucket not found") ||
        uploadError.message.includes("not found")
          ? "Run migration 202612170002_user_settings_and_connectors.sql to enable avatar uploads, or paste an image URL."
          : uploadError.message,
    };
  }

  const { data: publicUrlData } = supabase.storage
    .from("avatars")
    .getPublicUrl(storagePath);

  const publicUrl = publicUrlData.publicUrl;

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ avatar_path: publicUrl })
    .eq("id", userId);

  if (profileError) {
    return { error: profileError.message };
  }

  revalidateSettingsPaths();
  return { ok: true, avatarUrl: publicUrl };
}

export async function removeProfileAvatarAction(): Promise<SettingsActionResult> {
  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { error: "Unauthorized." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_path: null })
    .eq("id", userId);

  if (error) {
    return { error: error.message };
  }

  revalidateSettingsPaths();
  return { ok: true, avatarUrl: null };
}

export async function updatePreferencesAction(
  input: PreferencesUpdateInput
): Promise<SettingsActionResult> {
  const parsed = preferencesUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid preferences update.",
    };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { error: "Unauthorized." };
  }

  // Update accent color first (always exists on profiles)
  if (parsed.data.accentColor) {
    const { error: accentErr } = await supabase
      .from("profiles")
      .update({ accent_color: parsed.data.accentColor })
      .eq("id", userId);
    if (accentErr) {
      return { error: accentErr.message };
    }
  }

  // Merge and persist JSONB preferences if present
  if (parsed.data.preferences) {
    const existingRes = await supabase
      .from("profiles")
      .select("preferences")
      .eq("id", userId)
      .maybeSingle<{ preferences?: Partial<UserPreferences> | null }>();

    if (existingRes.error?.code === "42703") {
      revalidateSettingsPaths();
      return {
        ok: true,
        warning:
          "Apply migration 202612170002_user_settings_and_connectors.sql to persist preferences across devices.",
      };
    }

    const current = mergeUserPreferences(existingRes.data?.preferences);
    const nextPrefs: UserPreferences = {
      ...current,
      ...parsed.data.preferences,
      notifications: {
        ...current.notifications,
        ...(parsed.data.preferences.notifications ?? {}),
      },
    };

    const { error: prefErr } = await supabase
      .from("profiles")
      .update({ preferences: nextPrefs })
      .eq("id", userId);

    if (prefErr) {
      if (prefErr.code === "42703") {
        revalidateSettingsPaths();
        return {
          ok: true,
          warning:
            "Apply migration 202612170002_user_settings_and_connectors.sql to persist preferences.",
        };
      }
      return { error: prefErr.message };
    }
  }

  revalidateSettingsPaths();
  return { ok: true };
}

export async function updateConnectorAction(
  input: ConnectorUpdateInput
): Promise<SettingsActionResult> {
  const parsed = connectorUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid connector config.",
    };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { error: "Unauthorized." };
  }

  const { data: memberRow } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle<{ workspace_id: string }>();

  if (!memberRow?.workspace_id) {
    return { error: "Workspace not found." };
  }

  const wsRes = await supabase
    .from("workspaces")
    .select("connectors")
    .eq("id", memberRow.workspace_id)
    .maybeSingle<{ connectors?: WorkspaceConnectorsMap | null }>();

  if (wsRes.error?.code === "42703") {
    return {
      ok: true,
      warning:
        "Apply migration 202612170002_user_settings_and_connectors.sql to persist connectors in Supabase.",
    };
  }

  const currentMap: WorkspaceConnectorsMap = wsRes.data?.connectors ?? {};
  const existingEntry = currentMap[parsed.data.connectorId];

  const nextMap: WorkspaceConnectorsMap = {
    ...currentMap,
    [parsed.data.connectorId]: {
      enabled: parsed.data.enabled,
      connectedAt: parsed.data.enabled
        ? (existingEntry?.connectedAt ?? new Date().toISOString())
        : null,
      config: parsed.data.config,
    },
  };

  const { error: updateErr } = await supabase
    .from("workspaces")
    .update({ connectors: nextMap })
    .eq("id", memberRow.workspace_id);

  if (updateErr) {
    if (updateErr.code === "42703") {
      return {
        ok: true,
        warning:
          "Apply migration 202612170002_user_settings_and_connectors.sql to persist connectors.",
      };
    }
    return { error: updateErr.message };
  }

  revalidatePath("/settings");
  return { ok: true };
}

export async function sendTestNotificationEmailAction(): Promise<SettingsActionResult> {
  if (!isResendConfigured()) {
    return {
      error: "RESEND_API_KEY is not configured in your environment variables.",
    };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { error: "Supabase is not configured." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { error: "Your session expired. Please sign in again." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, full_name")
    .eq("id", userId)
    .maybeSingle<{ email: string | null; full_name: string | null }>();

  const claimEmail =
    typeof claimsData?.claims?.email === "string"
      ? claimsData.claims.email
      : "";
  const email = profile?.email?.trim() || claimEmail;
  if (!email) {
    return { error: "No email address found for your account." };
  }

  const res = await sendTestNotificationEmail({
    email,
    fullName: profile?.full_name?.trim() || email.split("@")[0] || "there",
  });

  if (!res.ok) {
    return {
      error:
        res.error ||
        "Could not send test email. Verify your Resend API key and domain.",
    };
  }

  return { ok: true };
}

export async function completeWorkspaceTourAction(): Promise<SettingsActionResult> {
  if (!getSupabaseEnv().isConfigured) {
    return { ok: true };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { error: "Unauthorized." };
  }

  const existingRes = await supabase
    .from("profiles")
    .select("preferences")
    .eq("id", userId)
    .maybeSingle<{ preferences?: Partial<UserPreferences> | null }>();

  // Gracefully succeed if preferences column migration isn't applied yet
  if (existingRes.error?.code === "42703") {
    return { ok: true };
  }

  const current = mergeUserPreferences(existingRes.data?.preferences);
  const nextPrefs: UserPreferences = {
    ...current,
    tourCompletedAt: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("profiles")
    .update({ preferences: nextPrefs })
    .eq("id", userId);

  if (error && error.code !== "42703") {
    return { error: error.message };
  }

  return { ok: true };
}
