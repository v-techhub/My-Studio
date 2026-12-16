"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  Search,
  UserPlus,
  Building2,
  Mail,
  FolderKanban,
  ArrowUpRight,
  Pencil,
  Archive,
  RotateCcw,
  Users,
  Copy,
  Plus,
} from "lucide-react";
import { toggleArchiveClientAction } from "@/features/clients/actions";
import { ClientDrawer } from "./client-drawer";
import { StudioToast, useStudioToast } from "@/components/ui/studio-toast";
import { resolveAccent } from "@/lib/accent";
import type { ClientListItem } from "@/lib/dal/clients";
import { cn } from "@/lib/utils";

type StatusTab = "active" | "archived";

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

export function ClientsView({
  clients,
  accentColor,
}: {
  clients: ClientListItem[];
  accentColor?: string | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const palette = resolveAccent(accentColor);

  const [tab, setTab] = React.useState<StatusTab>("active");
  const [query, setQuery] = React.useState("");
  const [drawerOpen, setDrawerOpen] = React.useState(
    () => searchParams.get("new") === "1"
  );
  const [editingClient, setEditingClient] =
    React.useState<ClientListItem | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const { toast, showToast } = useStudioToast();

  const searchInputRef = React.useRef<HTMLInputElement | null>(null);

  // Power-user "/" (search) and "C" (new client) keyboard shortcuts
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (drawerOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT"
      )
        return;

      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        (e.key === "c" || e.key === "C") &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        e.preventDefault();
        setEditingClient(null);
        setDrawerOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  const activeClients = clients.filter((c) => !c.archived_at);
  const archivedClients = clients.filter((c) => Boolean(c.archived_at));

  const visibleClients = (tab === "active" ? activeClients : archivedClients).filter(
    (c) => {
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        (c.company?.toLowerCase().includes(q) ?? false) ||
        (c.email?.toLowerCase().includes(q) ?? false)
      );
    }
  );

  const openCreate = () => {
    setEditingClient(null);
    setDrawerOpen(true);
  };

  const openEdit = (client: ClientListItem) => {
    setEditingClient(client);
    setDrawerOpen(true);
  };

  const handleToggleArchive = async (client: ClientListItem) => {
    const willArchive = !client.archived_at;
    setBusyId(client.id);
    const res = await toggleArchiveClientAction(client.id, willArchive);
    setBusyId(null);
    if (res?.error) {
      showToast(res.error, "error");
      return;
    }
    showToast(
      willArchive ? `Archived ${client.name}` : `Restored ${client.name}`
    );
    router.refresh();
  };

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`);
    } catch {
      showToast("Could not copy email", "error");
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="font-mono text-[10.5px] font-medium tracking-wider uppercase text-muted-foreground">
            Client Directory
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[28px]">
            Clients
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {activeClients.length} active{" "}
            {activeClients.length === 1 ? "client" : "clients"}
            {archivedClients.length > 0
              ? ` · ${archivedClients.length} archived`
              : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-medium shadow-xs transition active:scale-[0.98] cursor-pointer",
            palette.bg,
            palette.bgHover
          )}
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span>New Client</span>
          <kbd className="hidden rounded bg-black/20 px-1.5 py-0.5 font-mono text-[10px] leading-none opacity-85 sm:inline-block">
            C
          </kbd>
        </button>
      </div>

      {/* Search + Segmented Status Filter */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clients..."
            className="h-9 w-full rounded-lg border border-border bg-card pr-8 pl-8 text-base text-foreground placeholder:text-muted-foreground/70 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none sm:text-xs"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground">
            /
          </kbd>
        </div>

        <div className="inline-flex items-center rounded-lg border border-border bg-surface/60 p-0.5">
          {(
            [
              { id: "active", label: `Active (${activeClients.length})` },
              { id: "archived", label: `Archived (${archivedClients.length})` },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="clients-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-md bg-background shadow-2xs"
                  />
                )}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clients Hairline Table / List */}
      <div className="mt-5">
        {visibleClients.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-16 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
              <Users className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-sm font-semibold text-foreground">
              {query.trim()
                ? "No matching clients"
                : tab === "archived"
                  ? "No archived clients"
                  : "No clients yet"}
            </h2>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
              {query.trim()
                ? `No clients matched "${query}".`
                : tab === "archived"
                  ? "Archived clients stay preserved here alongside their historical projects."
                  : "Create your first client profile to associate them with dedicated project workspaces."}
            </p>
            {query.trim() ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-4 h-8 rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
              >
                Clear search
              </button>
            ) : tab === "active" ? (
              <button
                type="button"
                onClick={openCreate}
                className={cn(
                  "mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-medium shadow-xs transition cursor-pointer",
                  palette.bg,
                  palette.bgHover
                )}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Add your first client
              </button>
            ) : null}
          </div>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {visibleClients.map((client) => (
              <div
                key={client.id}
                className="group relative flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface/75"
              >
                <span
                  className={cn(
                    "pointer-events-none absolute top-2.5 bottom-2.5 left-0 w-[2px] rounded-r-full opacity-0 transition-opacity duration-150 group-hover:opacity-100",
                    palette.bg
                  )}
                />

                <Link
                  href={`/clients/${client.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3.5"
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-semibold",
                      palette.soft,
                      palette.text
                    )}
                  >
                    {getInitials(client.name)}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground group-hover:underline">
                        {client.name}
                      </span>
                      {client.company && (
                        <span className="hidden items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] text-muted-foreground sm:inline-flex">
                          <Building2 className="h-2.5 w-2.5" />
                          {client.company}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      {client.email ? (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {client.email}
                        </span>
                      ) : (
                        <span>No email added</span>
                      )}
                    </div>
                  </div>
                </Link>

                <div className="flex items-center gap-3">
                  {/* Linked projects pill */}
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                    <FolderKanban className="h-3 w-3" />
                    {client.totalProjects}{" "}
                    {client.totalProjects === 1 ? "project" : "projects"}
                  </span>

                  {/* Hover-revealed native action tray */}
                  <div className="flex items-center gap-0.5 rounded-lg border border-border/80 bg-background/95 p-0.5 shadow-xs transition-all duration-150 opacity-100 sm:pointer-events-none sm:translate-x-1 sm:opacity-0 sm:group-hover:pointer-events-auto sm:group-hover:translate-x-0 sm:group-hover:opacity-100 sm:group-focus-within:pointer-events-auto sm:group-focus-within:translate-x-0 sm:group-focus-within:opacity-100">
                    {client.email && (
                      <button
                        type="button"
                        onClick={() => handleCopyEmail(client.email!)}
                        title="Copy email"
                        aria-label={`Copy email for ${client.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {!client.archived_at && (
                      <Link
                        href={`/projects?new=1&clientId=${client.id}`}
                        title="New project for client"
                        aria-label={`New project for ${client.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(client)}
                      title="Edit client"
                      aria-label={`Edit ${client.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === client.id}
                      onClick={() => handleToggleArchive(client)}
                      title={
                        client.archived_at ? "Restore client" : "Archive client"
                      }
                      aria-label={
                        client.archived_at
                          ? `Restore ${client.name}`
                          : `Archive ${client.name}`
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground disabled:opacity-40 cursor-pointer"
                    >
                      {client.archived_at ? (
                        <RotateCcw className="h-3.5 w-3.5" />
                      ) : (
                        <Archive className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <Link
                      href={`/clients/${client.id}`}
                      title="View client"
                      aria-label={`View ${client.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <StudioToast toast={toast} accentColor={accentColor} />

      <ClientDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        client={editingClient}
        accentColor={accentColor}
      />
    </div>
  );
}
