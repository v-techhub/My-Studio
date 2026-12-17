"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { notifyWelcomeUser } from "@/lib/email/notifications";
import { onboardingSchema, type OnboardingInput } from "./schemas";

export type OnboardingActionResult = {
  ok?: boolean;
  error?: string;
  warning?: string;
};

export async function completeOnboardingAction(
  input: OnboardingInput
): Promise<OnboardingActionResult> {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Please check your studio details.",
    };
  }

  if (!getSupabaseEnv().isConfigured) {
    return { ok: true };
  }

  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims?.sub) {
    return { error: "Your session expired. Please sign in again." };
  }

  const userId = claimsData.claims.sub;
  const userEmail =
    typeof claimsData.claims.email === "string"
      ? claimsData.claims.email
      : "";
  const {
    fullName,
    studioName,
    discipline,
    clientVolume,
    replacedTools,
    accentColor,
    clientName,
    projectName,
  } = parsed.data;

  // Check if this is the user's very first onboarding completion (send welcome email once)
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("email, onboarding_completed_at")
    .eq("id", userId)
    .maybeSingle<{
      email: string | null;
      onboarding_completed_at: string | null;
    }>();
  const isFirstCompletion = !existingProfile?.onboarding_completed_at;
  const welcomeEmail = existingProfile?.email || userEmail;

  // 1. Update profile onboarding state, craft, volume, replaced tools & accent
  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      discipline,
      client_volume: clientVolume,
      replaced_tools: replacedTools,
      accent_color: accentColor,
      onboarding_completed_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (profileError) {
    if (profileError.code === "42P01" || profileError.code === "42703") {
      return {
        ok: true,
        warning:
          "Run the SQL files in supabase/migrations/ to persist your studio setup.",
      };
    }
    return { error: profileError.message };
  }

  // 2. Update the user's workspace name
  const { data: memberRow } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle<{ workspace_id: string }>();

  const workspaceId = memberRow?.workspace_id ?? null;

  if (workspaceId) {
    await supabase
      .from("workspaces")
      .update({ name: studioName })
      .eq("id", workspaceId);

    // 3. Optionally create the user's first client + project
    let clientId: string | null = null;
    if (clientName) {
      const { data: createdClient } = await supabase
        .from("clients")
        .insert({
          workspace_id: workspaceId,
          name: clientName,
        })
        .select("id")
        .single<{ id: string }>();
      clientId = createdClient?.id ?? null;
    }

    if (projectName) {
      await supabase.from("projects").insert({
        workspace_id: workspaceId,
        client_id: clientId,
        name: projectName,
        status: "active",
        created_by: userId,
      });
    }
  }

  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/projects");
  revalidatePath("/clients");

  if (isFirstCompletion && welcomeEmail) {
    after(async () => {
      await notifyWelcomeUser({
        email: welcomeEmail,
        fullName,
        studioName,
      });
    });
  }

  return { ok: true };
}
