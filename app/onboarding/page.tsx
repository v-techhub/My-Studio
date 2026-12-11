import { Suspense } from "react";
import type { Metadata } from "next";
import { requireUser, getUserWorkspace } from "@/lib/dal/auth";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";

export const metadata: Metadata = {
  title: "Set up your studio — MYStudio",
  description: "Personalize your MYStudio freelance workspace in seconds.",
};

async function OnboardingContent() {
  const user = await requireUser();
  const workspace = await getUserWorkspace(user.id);

  const defaultFullName = user.fullName;
  const firstName = defaultFullName.split(/\s+/)[0] || "My";
  const defaultStudioName = workspace?.name ?? `${firstName}'s Studio`;

  return (
    <OnboardingFlow
      defaultFullName={defaultFullName}
      defaultStudioName={defaultStudioName}
      userEmail={user.email}
      avatarUrl={user.avatarUrl}
    />
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-blue-600" />
        </div>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}
