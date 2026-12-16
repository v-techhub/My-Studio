import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthBackdrop } from "@/components/auth/auth-backdrop";
import { getCurrentUser } from "@/lib/dal/auth";
import { getInvitationPreview } from "@/lib/dal/invitations";
import { InviteAcceptCard } from "@/components/invitations/invite-accept-card";

export const metadata: Metadata = {
  title: "Project Invitation — MYStudio",
  description: "Accept your private client invitation to join a MYStudio project workspace.",
};

async function InviteContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [preview, currentUser] = await Promise.all([
    getInvitationPreview(token),
    getCurrentUser(),
  ]);

  return (
    <InviteAcceptCard
      token={token}
      preview={preview}
      currentUserEmail={currentUser?.email ?? null}
    />
  );
}

export default function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-zinc-950 px-4 py-10">
      <AuthBackdrop />
      <div className="relative z-10 w-full max-w-[420px]">
        <Suspense
          fallback={
            <div className="h-80 w-full animate-pulse rounded-2xl border border-zinc-800 bg-zinc-950/90" />
          }
        >
          <InviteContent params={params} />
        </Suspense>
      </div>
    </div>
  );
}
