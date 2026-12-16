import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireUser, getUserWorkspace } from "@/lib/dal/auth";
import { getDashboardData } from "@/lib/dal/dashboard";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard — MYStudio",
  description: "Overview of your active client projects, tasks, and deadlines.",
};

async function DashboardContent() {
  const user = await requireUser();
  const workspace = await getUserWorkspace(user.id);

  // Edge case: client-only accounts (no workspace, but member of client project(s))
  // must never see the freelancer dashboard.
  if (!workspace && getSupabaseEnv().isConfigured) {
    const supabase = await createClient();
    const { data: clientMemberships } = await supabase
      .from("project_members")
      .select("project_id")
      .eq("user_id", user.id)
      .eq("role", "client")
      .returns<{ project_id: string }[]>();

    if (clientMemberships && clientMemberships.length === 1) {
      redirect(`/projects/${clientMemberships[0].project_id}`);
    }
    if (clientMemberships && clientMemberships.length > 1) {
      redirect("/projects");
    }
  }

  // Send first-time freelancers with a bootstrapped profile to /onboarding
  if (user.profile && !user.profile.onboarding_completed_at && workspace) {
    redirect("/onboarding");
  }

  const data = await getDashboardData(user.id);

  const firstName =
    user.fullName.trim().split(/\s+/)[0] ||
    user.email.split("@")[0] ||
    "there";

  const studioName = workspace?.name ?? `${firstName}'s Studio`;
  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <DashboardView
      firstName={firstName}
      studioName={studioName}
      discipline={user.profile?.discipline}
      accentColor={user.profile?.accent_color}
      todayIso={todayIso}
      data={data}
      needsProfileBackfill={!user.profile && getSupabaseEnv().isConfigured}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
          <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
          <div className="mt-6 h-28 animate-pulse rounded-xl bg-muted/70" />
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="h-64 animate-pulse rounded-xl bg-muted/60 lg:col-span-8" />
            <div className="h-64 animate-pulse rounded-xl bg-muted/60 lg:col-span-4" />
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
