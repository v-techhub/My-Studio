"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import {
  Search,
  Plus,
  FolderKanban,
  Users,
  ArrowUpRight,
  Pencil,
  MessageSquare,
  CheckSquare,
  FolderLock,
} from "lucide-react";
import { ProjectDrawer, type EditableProject } from "./project-drawer";
import { resolveAccent } from "@/lib/accent";
import type { ClientOption, ProjectListItem } from "@/lib/dal/projects";
import type { ProjectStatus } from "@/types/database";
import { cn } from "@/lib/utils";

type FilterStatus = "all" | ProjectStatus;

export function ProjectsView({
  projects,
  clients,
  canCreate,
  accentColor,
}: {
  projects: ProjectListItem[];
  clients: ClientOption[];
  canCreate: boolean;
  accentColor?: string | null;
}) {
  const searchParams = useSearchParams();
  const palette = resolveAccent(accentColor);

  const [statusFilter, setStatusFilter] = React.useState<FilterStatus>("all");
  const [query, setQuery] = React.useState("");
  const [drawerOpen, setDrawerOpen] = React.useState(
    () => canCreate && searchParams.get("new") === "1"
  );
  const [editingProject, setEditingProject] =
    React.useState<EditableProject | null>(null);

  const defaultClientId = searchParams.get("clientId");
  const searchRef = React.useRef<HTMLInputElement | null>(null);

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
        searchRef.current?.focus();
      } else if (
        (e.key === "c" || e.key === "C") &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        canCreate
      ) {
        e.preventDefault();
        setEditingProject(null);
        setDrawerOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, canCreate]);

  const filtered = projects.filter((p) => {
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    if (statusFilter === "all" && p.status === "archived") return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.clientName?.toLowerCase().includes(q) ?? false)
    );
  });

  const openCreate = () => {
    setEditingProject(null);
    setDrawerOpen(true);
  };

  const openEdit = (p: ProjectListItem) => {
    setEditingProject({
      id: p.id,
      name: p.name,
      description: p.description,
      client_id: p.client_id,
      status: p.status,
      due_date: p.due_date,
    });
    setDrawerOpen(true);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="font-mono text-[10.5px] font-medium tracking-wider uppercase text-muted-foreground">
            Workspaces
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[28px]">
            Projects
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {projects.filter((p) => p.status === "active").length} active
            workspaces · {projects.length} total
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={openCreate}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-medium shadow-xs transition active:scale-[0.98] cursor-pointer",
              palette.bg,
              palette.bgHover
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Project</span>
            <kbd className="hidden rounded bg-black/20 px-1.5 py-0.5 font-mono text-[10px] leading-none opacity-85 sm:inline-block">
              C
            </kbd>
          </button>
        )}
      </div>

      {/* Search + Status Filter Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects..."
            className="h-9 w-full rounded-lg border border-border bg-card pr-8 pl-8 text-base text-foreground placeholder:text-muted-foreground/70 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none sm:text-xs"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground">
            /
          </kbd>
        </div>

        <div className="no-scrollbar inline-flex max-w-full flex-nowrap items-center overflow-x-auto rounded-lg border border-border bg-surface/60 p-0.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "active", label: "Active" },
              { id: "on_hold", label: "On Hold" },
              { id: "completed", label: "Completed" },
              { id: "archived", label: "Archived" },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={cn(
                  "relative shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="projects-status-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-md bg-background shadow-2xs"
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Projects List */}
      <div className="mt-5">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-16 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
              <FolderKanban className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-sm font-semibold text-foreground">
              {query.trim() ? "No matching projects" : "No projects yet"}
            </h2>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
              {query.trim()
                ? `No projects matched "${query}".`
                : "Create your first project workspace to collaborate with a client via one private link."}
            </p>
            {query.trim() ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-4 h-8 rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
              >
                Clear search
              </button>
            ) : canCreate ? (
              <button
                type="button"
                onClick={openCreate}
                className={cn(
                  "mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-medium shadow-xs transition cursor-pointer",
                  palette.bg,
                  palette.bgHover
                )}
              >
                <Plus className="h-3.5 w-3.5" />
                Create your first project
              </button>
            ) : null}
          </div>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {filtered.map((project) => {
              const pct =
                project.totalTasks > 0
                  ? Math.round((project.doneTasks / project.totalTasks) * 100)
                  : 0;

              return (
                <div
                  key={project.id}
                  className="group relative flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface/75"
                >
                  <span
                    className={cn(
                      "pointer-events-none absolute top-2.5 bottom-2.5 left-0 w-[2px] rounded-r-full opacity-0 transition-opacity duration-150 group-hover:opacity-100",
                      palette.bg
                    )}
                  />

                  <Link
                    href={`/projects/${project.id}`}
                    className="flex min-w-0 flex-1 items-center gap-3.5"
                  >
                    <span
                      className={cn(
                        "h-2.5 w-2.5 shrink-0 rounded-full",
                        project.status === "on_hold"
                          ? "bg-amber-500"
                          : project.status === "completed"
                            ? "bg-emerald-500"
                            : project.status === "archived"
                              ? "bg-zinc-500"
                              : palette.dot
                      )}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-foreground group-hover:underline">
                          {project.name}
                        </span>
                        {project.unreadCount > 0 && (
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold",
                              palette.soft,
                              palette.text
                            )}
                          >
                            {project.unreadCount} new
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {project.clientName ?? "No client linked"} ·{" "}
                        <span className="capitalize">
                          {project.status.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  </Link>

                  <div className="flex items-center gap-4">
                    {/* Task Progress */}
                    <div className="hidden w-24 sm:block">
                      <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                        <span>
                          {project.doneTasks}/{project.totalTasks}
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={cn("h-full rounded-full", palette.dot)}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Member count */}
                    <span className="hidden items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[10.5px] text-muted-foreground md:inline-flex">
                      <Users className="h-3 w-3" />
                      {project.memberCount}
                    </span>

                    {/* Due Date */}
                    <span className="w-20 text-right font-mono text-[11px] text-muted-foreground">
                      {project.due_date ?? "No date"}
                    </span>

                    {/* Hover-revealed native quick-jump tray */}
                    <div className="flex items-center gap-0.5 rounded-lg border border-border/80 bg-background/95 p-0.5 shadow-xs transition-all duration-150 opacity-100 sm:pointer-events-none sm:translate-x-1 sm:opacity-0 sm:group-hover:pointer-events-auto sm:group-hover:translate-x-0 sm:group-hover:opacity-100 sm:group-focus-within:pointer-events-auto sm:group-focus-within:translate-x-0 sm:group-focus-within:opacity-100">
                      <Link
                        href={`/projects/${project.id}/messages`}
                        title="Messages"
                        aria-label={`Messages for ${project.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/projects/${project.id}/tasks`}
                        title="Tasks"
                        aria-label={`Tasks for ${project.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground"
                      >
                        <CheckSquare className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/projects/${project.id}/files`}
                        title="Files"
                        aria-label={`Files for ${project.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground"
                      >
                        <FolderLock className="h-3.5 w-3.5" />
                      </Link>
                      {canCreate && (
                        <button
                          type="button"
                          onClick={() => openEdit(project)}
                          title="Edit project"
                          aria-label={`Edit ${project.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <Link
                        href={`/projects/${project.id}`}
                        title="Open workspace"
                        aria-label={`Open ${project.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {canCreate && (
        <ProjectDrawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          project={editingProject}
          defaultClientId={defaultClientId}
          clients={clients}
          accentColor={accentColor}
        />
      )}
    </div>
  );
}
