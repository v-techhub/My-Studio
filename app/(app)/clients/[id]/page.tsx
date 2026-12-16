import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireUser, getUserWorkspace } from "@/lib/dal/auth";
import { getClientById } from "@/lib/dal/clients";
import { ClientDetailView } from "@/components/clients/client-detail-view";

export const metadata: Metadata = {
  title: "Client Profile — MYStudio",
  description: "View client details, private notes, and associated projects.",
};

async function ClientDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const workspace = await getUserWorkspace(user.id);

  if (!workspace && user.profile) {
    redirect("/projects");
  }

  const data = await getClientById(id);
  if (!data) {
    notFound();
  }

  return (
    <ClientDetailView
      data={data}
      accentColor={user.profile?.accent_color}
    />
  );
}

export default function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
          <div className="h-5 w-24 animate-pulse rounded bg-muted" />
          <div className="mt-5 h-14 w-72 animate-pulse rounded-xl bg-muted/70" />
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="h-56 animate-pulse rounded-xl bg-muted/60 lg:col-span-8" />
            <div className="h-56 animate-pulse rounded-xl bg-muted/60 lg:col-span-4" />
          </div>
        </div>
      }
    >
      <ClientDetailContent params={params} />
    </Suspense>
  );
}
