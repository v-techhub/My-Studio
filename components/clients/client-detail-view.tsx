"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  Pencil,
  Archive,
  RotateCcw,
  Plus,
  FolderKanban,
  ArrowUpRight,
  Copy,
  Check,
  StickyNote,
} from "lucide-react";
import { toggleArchiveClientAction } from "@/features/clients/actions";
import { ClientDrawer } from "./client-drawer";
import { resolveAccent } from "@/lib/accent";
import type { ClientDetailData } from "@/lib/dal/clients";
import { cn } from "@/lib/utils";

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("")
      .slice(0, 2) || "CL"
  );
}

export function ClientDetailView({
  data,
  accentColor,
}: {
  data: ClientDetailData;
  accentColor?: string | null;
}) {
  const router = useRouter();
  const palette = resolveAccent(accentColor);
  const { client, projects } = data;

  const [editOpen, setEditOpen] = React.useState(false);
  const [archiving, setArchiving] = React.useState(false);
  const [copiedEmail, setCopiedEmail] = React.useState(false);

  const handleCopyEmail = async () => {
    if (!client.email) return;
    await navigator.clipboard.writeText(client.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleToggleArchive = async () => {
    setArchiving(true);
    await toggleArchiveClientAction(client.id, !client.archived_at);
    setArchiving(false);
    router.refresh();
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      {/* Back Breadcrumb */}
      <Link
        href="/clients"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Clients
      </Link>

      {/* Editorial Profile Header */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div className="flex items-center gap-4">
          <span
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-semibold",
              palette.soft,
              palette.text
            )}
          >
            {getInitials(client.name)}
          </span>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
                {client.name}
              </h1>
              {client.archived_at && (
                <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                  Archived
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
              {client.company || "Independent Client"} · {projects.length}{" "}
              {projects.length === 1 ? "project" : "projects"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
            Edit
          </button>
          <button
            type="button"
            disabled={archiving}
            onClick={handleToggleArchive}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-muted-foreground transition hover:bg-surface hover:text-foreground disabled:opacity-50 cursor-pointer"
          >
            {client.archived_at ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                Restore
              </>
            ) : (
              <>
                <Archive className="h-3.5 w-3.5" />
                Archive
              </>
            )}
          </button>
          <Link
            href={`/projects?new=1&clientId=${client.id}`}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-medium shadow-xs transition",
              palette.bg,
              palette.bgHover
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            New Project
          </Link>
        </div>
      </div>

      {/* Asymmetric 8 / 4 Content Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left (8 cols): Associated Projects */}
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between pb-3">
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Projects
            </h2>
          </div>

          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/40 px-6 py-12 text-center">
              <FolderKanban className="h-5 w-5 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium text-foreground">
                No projects linked to {client.name}
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Create a dedicated workspace to share messages, tasks, and
                private files with this client.
              </p>
              <Link
                href={`/projects?new=1&clientId=${client.id}`}
                className={cn(
                  "mt-4 inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium transition",
                  palette.bg,
                  palette.bgHover
                )}
              >
                <Plus className="h-3.5 w-3.5" />
                Create Project
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="group flex items-center justify-between px-5 py-4 transition hover:bg-surface/70"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        "h-2 w-2 shrink-0 rounded-full",
                        project.status === "on_hold"
                          ? "bg-amber-500"
                          : project.status === "completed"
                            ? "bg-emerald-500"
                            : palette.dot
                      )}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-foreground group-hover:underline">
                        {project.name}
                      </div>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {project.due_date
                          ? `Due ${project.due_date}`
                          : "No deadline set"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">
                      {project.status.replace("_", " ")}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right (4 cols): Contact Details + Private Notes */}
        <div className="space-y-6 lg:col-span-4">
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
              Contact Details
            </h2>

            <dl className="mt-4 space-y-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </dt>
                <dd className="flex items-center gap-1.5 font-medium text-foreground">
                  <span className="max-w-[160px] truncate">
                    {client.email || "—"}
                  </span>
                  {client.email && (
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      title="Copy email"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-border bg-surface text-muted-foreground transition hover:text-foreground cursor-pointer"
                    >
                      {copiedEmail ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  )}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5" />
                  Phone
                </dt>
                <dd className="font-medium text-foreground">
                  {client.phone || "—"}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <Building2 className="h-3.5 w-3.5" />
                  Company
                </dt>
                <dd className="font-medium text-foreground">
                  {client.company || "—"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-muted-foreground">
                <StickyNote className="h-3.5 w-3.5" />
                Private Notes
              </h2>
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="text-[11px] font-medium text-muted-foreground transition hover:text-foreground cursor-pointer"
              >
                Edit
              </button>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
              {client.notes || "No private notes yet. Only you can see this."}
            </p>
          </section>
        </div>
      </div>

      <ClientDrawer
        open={editOpen}
        onOpenChange={setEditOpen}
        client={client}
        accentColor={accentColor}
      />
    </div>
  );
}
