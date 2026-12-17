import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireUser, getUserWorkspace } from "@/lib/dal/auth";
import { getWorkspaceClients } from "@/lib/dal/clients";
import { ClientsView } from "@/components/clients/clients-view";

export const metadata: Metadata = {
  title: "Clients — ShipDesk",
  description: "Create and manage your client profiles.",
};

async function ClientsContent() {
  const user = await requireUser();
  const workspace = await getUserWorkspace(user.id);

  // Client-only accounts (no workspace) cannot access the freelancer's client directory
  if (!workspace && user.profile) {
    redirect("/projects");
  }

  const clients = await getWorkspaceClients();

  return (
    <ClientsView
      clients={clients}
      accentColor={user.profile?.accent_color}
    />
  );
}

export default function ClientsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
          <div className="h-8 w-40 animate-pulse rounded-md bg-muted" />
          <div className="mt-6 h-10 w-64 animate-pulse rounded-lg bg-muted/70" />
          <div className="mt-5 h-56 animate-pulse rounded-xl bg-muted/60" />
        </div>
      }
    >
      <ClientsContent />
    </Suspense>
  );
}
