"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUp,
  AudioLines,
  ChevronDown,
  FolderKanban,
  ListChecks,
  Mic,
  MoreHorizontal,
  Paperclip,
  SlidersHorizontal,
  Sparkles,
  Zap,
} from "lucide-react";
import { AiLiquidOrb } from "./ai-liquid-orb";
import { StudioToast, useStudioToast } from "@/components/ui/studio-toast";
import type { ProjectListItem } from "@/lib/dal/projects";
import { cn } from "@/lib/utils";

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

function formatRelative(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `Updated ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Updated ${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `Updated ${days}d ago`;
}

const CAPABILITY_CARDS = [
  {
    title: "Work Smarter",
    badge: "PRODUCTIVITY",
    description:
      "Summarize client threads, draft status updates, and automate follow-ups with AI.",
    icon: Zap,
    iconBox:
      "bg-violet-500/15 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300",
    prompt: "Summarize all open deliverables and blockers across my active projects",
  },
  {
    title: "Instant Roadmaps",
    badge: null,
    description:
      "Turn a client brief into phased Timeline milestones and Kanban tasks in seconds.",
    icon: ListChecks,
    iconBox:
      "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300",
    prompt: "Generate a 3-week Planning, Design, and Build roadmap for a brand redesign",
  },
  {
    title: "Speak & Get Answers",
    badge: null,
    description:
      "Use voice or natural language to query deadlines, files, and client health.",
    icon: Mic,
    iconBox:
      "bg-amber-500/15 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300",
    prompt: "Which client deliverables are due this week and still awaiting review?",
  },
] as const;

export function AiWorkspaceView({
  firstName,
  studioName,
  recentProjects,
  accentColor,
}: {
  firstName: string;
  studioName: string;
  recentProjects: ProjectListItem[];
  accentColor?: string | null;
}) {
  const { toast, showToast } = useStudioToast();
  const [prompt, setPrompt] = React.useState("");
  const [greeting, setGreeting] = React.useState("Welcome back");

  React.useEffect(() => {
    setGreeting(getTimeGreeting());
  }, []);

  const notifyComingSoon = (customMessage?: string) => {
    showToast(
      customMessage ??
        "ShipDesk AI is coming soon — we're finishing workspace indexing & live actions."
    );
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    notifyComingSoon(
      "ShipDesk AI is coming soon! Your prompt preview is ready for early access."
    );
  };

  return (
    <div className="flex min-h-[calc(100dvh-56px)] w-full max-w-5xl flex-col justify-start px-5 py-8 sm:px-8 sm:py-10">
      {/* 3D Orb + Coming Soon Pill + Greeting */}
      <div className="flex flex-wrap items-center gap-5">
        <AiLiquidOrb size={88} />

        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface/80 px-3 py-1 text-[11px] font-medium text-muted-foreground shadow-2xs">
            <Sparkles className="h-3 w-3 text-blue-500" />
            <span>ShipDesk AI</span>
            <span className="text-border">·</span>
            <span className="font-semibold text-foreground">Coming Soon</span>
          </div>

          <h1 className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[28px]">
            {greeting}, {firstName}
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            What would you like to work on today?
          </p>
        </div>
      </div>

      {/* AI Prompt Composer Card */}
      <form
        onSubmit={handleSubmit}
        className="mt-7 rounded-2xl border border-border bg-card p-3.5 shadow-sm transition focus-within:border-foreground/25 focus-within:ring-2 focus-within:ring-foreground/5"
      >
        {/* Workspace Context Pill */}
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-surface px-2.5 py-1 text-xs font-medium text-foreground">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/shipdesk-logo.svg"
              alt="ShipDesk"
              className="h-4 w-4 rounded-[4px] object-cover"
            />
            <span className="max-w-[180px] truncate">{studioName}</span>
          </span>

          <span className="rounded-md bg-blue-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-blue-600 dark:text-blue-400">
            EARLY PREVIEW
          </span>
        </div>

        {/* Prompt Input */}
        <textarea
          rows={2}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              notifyComingSoon();
            }
          }}
          placeholder="Ask anything about your projects, timelines, or client deliverables..."
          className="w-full resize-none bg-transparent px-1 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />

        {/* Composer Toolbar */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => notifyComingSoon()}
              title="Attach project context (Coming soon)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface hover:text-foreground cursor-pointer"
            >
              <Paperclip className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => notifyComingSoon()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
            >
              <Sparkles className="h-3 w-3 text-blue-500" />
              <span>Build</span>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </button>

            <button
              type="button"
              onClick={() => notifyComingSoon()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
            >
              <SlidersHorizontal className="h-3 w-3 text-muted-foreground" />
              <span>Tools</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => notifyComingSoon()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
            >
              <span className="h-2 w-2 rounded-full bg-gradient-to-tr from-blue-500 to-violet-500" />
              <span>ShipDesk AI</span>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </button>

            <button
              type="button"
              onClick={() => notifyComingSoon()}
              title="Voice mode (Coming soon)"
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface hover:text-foreground sm:inline-flex cursor-pointer"
            >
              <AudioLines className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => notifyComingSoon()}
              title="Dictate prompt (Coming soon)"
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface hover:text-foreground sm:inline-flex cursor-pointer"
            >
              <Mic className="h-3.5 w-3.5" />
            </button>

            <button
              type="submit"
              aria-label="Send prompt"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background shadow-xs transition hover:opacity-90 active:scale-95 cursor-pointer"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </form>

      {/* 3 Capability Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {CAPABILITY_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => {
                setPrompt(card.prompt);
                notifyComingSoon(
                  `"${card.title}" is coming soon — prompt loaded into the composer.`
                );
              }}
              className="group flex items-start gap-3 rounded-xl border border-border bg-card p-3.5 text-left transition hover:border-foreground/25 hover:bg-surface/40 cursor-pointer"
            >
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                  card.iconBox
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-semibold text-foreground">
                    {card.title}
                  </span>
                  {card.badge && (
                    <span className="rounded bg-violet-500/12 px-1 py-0.5 font-mono text-[8.5px] font-semibold text-violet-600 dark:text-violet-300">
                      {card.badge}
                    </span>
                  )}
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                  {card.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Recent Projects */}
      <section className="mt-8">
        <div className="flex items-center justify-between gap-2 pb-3">
          <h2 className="text-xs font-semibold tracking-tight text-foreground">
            Recent Projects
          </h2>
          <Link
            href="/projects"
            className="text-xs font-medium text-blue-600 transition hover:underline dark:text-blue-400"
          >
            View All
          </Link>
        </div>

        {recentProjects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface/30 px-4 py-8 text-center text-xs text-muted-foreground">
            No active projects yet.{" "}
            <Link
              href="/projects"
              className="font-medium text-foreground underline underline-offset-2"
            >
              Create your first workspace
            </Link>
            .
          </div>
        ) : (
          <div className="divide-y divide-border/70 rounded-xl border border-border bg-card">
            {recentProjects.slice(0, 4).map((proj) => {
              const shortCode = proj.id.slice(0, 5).toUpperCase();
              return (
                <Link
                  key={proj.id}
                  href={`/projects/${proj.id}`}
                  className="group flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-surface/60 first:rounded-t-xl last:rounded-b-xl"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground">
                      <FolderKanban className="h-3.5 w-3.5" />
                    </span>
                    <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
                      SD-{shortCode}
                    </span>
                    <span className="truncate text-xs font-semibold text-foreground">
                      {proj.name}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <span className="hidden text-[11px] text-muted-foreground md:inline">
                      {formatRelative(proj.updated_at)}
                    </span>
                    <span className="rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {proj.doneTasks}/{proj.totalTasks} tasks
                    </span>
                    <MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground/60 transition group-hover:text-foreground" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <StudioToast toast={toast} accentColor={accentColor} />
    </div>
  );
}
