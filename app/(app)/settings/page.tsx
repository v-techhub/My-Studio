import Link from "next/link";
import type { Metadata } from "next";
import { Settings, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Settings — MYStudio",
  description: "Manage your MYStudio profile and workspace preferences.",
};

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex items-center justify-between border-b border-border pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
            Settings
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Profile details, studio identity, and workspace appearance.
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground">
              <Settings className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Studio Setup &amp; Theme
              </h2>
              <p className="text-xs text-muted-foreground">
                Update your studio name, craft, accent tone, or appearance
                anytime.
              </p>
            </div>
          </div>
          <Link
            href="/onboarding"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition hover:bg-surface"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-500" />
            Re-open Studio Setup
          </Link>
        </div>
      </div>
    </div>
  );
}
