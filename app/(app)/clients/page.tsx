import Link from "next/link";
import type { Metadata } from "next";
import { Users, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Clients — MYStudio",
  description: "Create and manage your client profiles.",
};

export default function ClientsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex items-center justify-between border-b border-border pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
            Clients
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Create and manage client profiles linked to your project workspaces.
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-16 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
          <Users className="h-5 w-5" />
        </span>
        <h2 className="mt-4 text-sm font-semibold text-foreground">
          Step 5 — Client Management
        </h2>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
          Full client profile creation, editing, and project linking is queued
          next in our development flow.
        </p>
        <Link
          href="/dashboard"
          className="mt-5 inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition hover:bg-surface"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
