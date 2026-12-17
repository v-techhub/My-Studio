import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireUser, getUserWorkspace } from "@/lib/dal/auth";
import { getStudioReportsData } from "@/lib/dal/reports";
import { ReportsView } from "@/components/reports/reports-view";

export const metadata: Metadata = {
  title: "Reports — ShipDesk",
  description:
    "Live insights into studio deliverables, completion rate, trends, and client activity.",
};

async function ReportsContent() {
  const user = await requireUser();
  const workspace = await getUserWorkspace(user.id);

  // Client-only accounts should never view studio-wide reports
  if (!workspace) {
    redirect("/projects");
  }

  const data = await getStudioReportsData();
  return <ReportsView data={data} />;
}

export default function ReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full px-5 py-8 sm:px-8">
          <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="h-32 animate-pulse rounded-2xl bg-muted/60" />
            <div className="h-32 animate-pulse rounded-2xl bg-muted/60" />
            <div className="h-32 animate-pulse rounded-2xl bg-muted/60" />
            <div className="h-32 animate-pulse rounded-2xl bg-muted/60" />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="h-72 animate-pulse rounded-2xl bg-muted/50 lg:col-span-5" />
            <div className="h-72 animate-pulse rounded-2xl bg-muted/50 lg:col-span-7" />
          </div>
        </div>
      }
    >
      <ReportsContent />
    </Suspense>
  );
}
