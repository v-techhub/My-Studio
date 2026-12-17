import { Suspense } from "react";
import type { Metadata } from "next";
import { getSettingsPageData } from "@/lib/dal/settings";
import { SettingsView } from "@/components/settings/settings-view";

export const metadata: Metadata = {
  title: "Settings — ShipDesk",
  description:
    "Manage your ShipDesk profile, preferences, notifications, and studio connectors.",
};

async function SettingsContent() {
  const data = await getSettingsPageData();
  return <SettingsView initialData={data} />;
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
          <div className="h-8 w-36 animate-pulse rounded-md bg-muted" />
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[216px_minmax(0,1fr)]">
            <div className="space-y-2">
              <div className="h-8 animate-pulse rounded-lg bg-muted/70" />
              <div className="h-8 animate-pulse rounded-lg bg-muted/60" />
              <div className="h-8 animate-pulse rounded-lg bg-muted/50" />
              <div className="h-8 animate-pulse rounded-lg bg-muted/40" />
            </div>
            <div className="space-y-4">
              <div className="h-40 animate-pulse rounded-xl bg-muted/60" />
              <div className="h-56 animate-pulse rounded-xl bg-muted/50" />
            </div>
          </div>
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
