"use client";

import * as React from "react";
import Link from "next/link";
import {
  Layers,
  Play,
  X,
  MessageSquare,
  CheckCircle2,
  FileText,
  Link2,
  Clock,
  Lock,
} from "lucide-react";

export function HeroSection() {
  const [modalOpen, setModalOpen] = React.useState(false);

  return (
    <section id="hero" className="relative border-b border-border">
      {/* Soft radial royal-blue/sky-blue aura matching the reference */}
      <div className="relative overflow-hidden px-4 pt-16 pb-16 sm:px-8 sm:pt-20 md:pt-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[440px] rounded-b-2xl opacity-90 dark:opacity-45"
          style={{
            background:
              "radial-gradient(125% 95% at 50% 100%, rgba(59, 130, 246, 0.52) 0%, rgba(96, 165, 250, 0.28) 38%, rgba(255, 255, 255, 0) 74%)",
          }}
        />

        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
          {/* Announcement pill */}
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-border bg-background/90 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-2xs backdrop-blur-xs">
            <Layers className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Built for independent freelancers &amp; studios</span>
          </div>

          {/* 2-line display H1 */}
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-foreground sm:text-5xl md:text-[3.65rem] md:leading-[1.06]">
            One calm workspace
            <br />
            for every client project
          </h1>

          {/* Subtitle */}
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Replace scattered WhatsApp threads, Google Drive links, and messy
            task boards. Invite clients with one private link and manage
            messages, tasks, and files in one organized workspace.
          </p>

          {/* CTA Row */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex h-10 items-center justify-center rounded-full bg-blue-600 px-6 text-sm font-medium text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_2px_10px_-2px_rgba(37,99,235,0.5)] transition hover:bg-blue-700"
            >
              Try for Free
            </Link>
            <Link
              href="/login"
              className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground shadow-2xs transition hover:bg-muted"
            >
              Log in
            </Link>
          </div>
        </div>

        {/* Hero Showcase Frame (matches Magic UI HeroVideoDialog frame) */}
        <div className="relative z-10 mx-auto mt-14 max-w-5xl">
          <div className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_60px_-20px_rgba(15,23,42,0.16)] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)]">
            {/* Subtle top bar */}
            <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-0.5 text-[11px] font-mono text-muted-foreground">
                <Lock className="h-2.5 w-2.5 text-blue-600" />
                mystudio.app/projects/northstar-rebrand
              </div>
              <div className="text-[11px] font-medium text-muted-foreground">
                Client Workspace
              </div>
            </div>

            {/* Clean interactive workspace preview behind play overlay */}
            <div className="relative grid min-h-[340px] grid-cols-1 bg-background sm:min-h-[420px] md:grid-cols-12">
              {/* Mini sidebar */}
              <div className="hidden border-r border-border bg-surface/70 p-4 md:col-span-3 md:block">
                <div className="mb-4 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Active Projects
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between rounded-lg border border-border bg-background px-2.5 py-2 text-xs font-medium text-foreground shadow-2xs">
                    <span>Northstar Rebrand</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                  </div>
                  <div className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs text-muted-foreground">
                    <span>Kova Mobile App</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </div>
                  <div className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs text-muted-foreground">
                    <span>Lumen Design System</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  </div>
                </div>

                <div className="mt-6 rounded-xl border border-border bg-background p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-foreground">
                    <Link2 className="h-3.5 w-3.5 text-blue-600" />
                    Private Invite Link
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Client verified · Access scoped to this project only
                  </p>
                </div>
              </div>

              {/* Main workspace preview */}
              <div className="p-5 sm:p-6 md:col-span-9">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold tracking-tight text-foreground">
                        Northstar Rebrand
                      </h2>
                      <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
                        Active
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Brand identity, web design &amp; component library · Due
                      May 24
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1">
                      <MessageSquare className="h-3 w-3 text-blue-600" />
                      Messages
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1">
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      Tasks
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1">
                      <FileText className="h-3 w-3 text-zinc-500" />
                      Files
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {/* Tasks column */}
                  <div className="rounded-xl border border-border bg-surface/60 p-4">
                    <div className="mb-3 flex items-center justify-between text-xs font-medium text-foreground">
                      <span>Shared Tasks</span>
                      <span className="text-[11px] text-muted-foreground">
                        3 of 4 done
                      </span>
                    </div>
                    <div className="space-y-2">
                      {[
                        {
                          title: "Approve homepage typography",
                          owner: "Client",
                          done: true,
                        },
                        {
                          title: "Upload brand assets & logos",
                          owner: "Client",
                          done: true,
                        },
                        {
                          title: "Deliver interactive prototype",
                          owner: "You",
                          done: false,
                        },
                      ].map((t) => (
                        <div
                          key={t.title}
                          className="flex items-center justify-between rounded-lg border border-border/70 bg-background px-3 py-2 text-xs"
                        >
                          <span
                            className={
                              t.done
                                ? "text-muted-foreground line-through"
                                : "font-medium text-foreground"
                            }
                          >
                            {t.title}
                          </span>
                          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                            {t.owner}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Messages column */}
                  <div className="rounded-xl border border-border bg-surface/60 p-4">
                    <div className="mb-3 flex items-center justify-between text-xs font-medium text-foreground">
                      <span>Project Messages</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Live
                      </span>
                    </div>
                    <div className="space-y-2.5 text-xs">
                      <div className="rounded-lg border border-border/70 bg-background p-2.5">
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          <span className="font-medium text-foreground">
                            Clara (Client)
                          </span>
                          <span className="inline-flex items-center gap-0.5">
                            <Clock className="h-2.5 w-2.5" /> 10:14 AM
                          </span>
                        </div>
                        <p className="mt-1 text-muted-foreground">
                          Uploaded the vector logos to Files. The new hero
                          layout looks crisp!
                        </p>
                      </div>
                      <div className="rounded-lg bg-blue-600 p-2.5 text-white">
                        <div className="flex items-center justify-between text-[11px] text-blue-100">
                          <span className="font-medium text-white">You</span>
                          <span>10:16 AM</span>
                        </div>
                        <p className="mt-1 text-blue-50">
                          Got them — updating the prototype now and marking the
                          task ready for review.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Centered pulsing royal-blue play button (matching HeroVideoDialog) */}
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                aria-label="Preview interactive workspace walkthrough"
                className="absolute inset-0 flex items-center justify-center bg-background/10 transition hover:bg-background/20 cursor-pointer"
              >
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-500/15 backdrop-blur-xs transition-transform duration-200 group-hover:scale-105">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-[0_8px_24px_-4px_rgba(37,99,235,0.65),inset_0_1px_0_0_rgba(255,255,255,0.3)] transition-transform duration-200 group-hover:scale-105">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive preview modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="MYStudio Walkthrough"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  How MYStudio replaces 4 scattered tools
                </h3>
                <p className="text-xs text-muted-foreground">
                  From project creation to client sign-off in under 60 seconds.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                {
                  step: "01",
                  title: "Create a client project",
                  desc: "Set scope, status, and deadlines from your central freelancer dashboard.",
                },
                {
                  step: "02",
                  title: "Share one private link",
                  desc: "Your client verifies their email and enters only the project they belong to.",
                },
                {
                  step: "03",
                  title: "Chat & track tasks together",
                  desc: "Real-time messages and shared tasks eliminate lost WhatsApp feedback.",
                },
                {
                  step: "04",
                  title: "Keep files private & organized",
                  desc: "Every deliverable lives in a private repository with scoped access.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-border bg-surface p-4"
                >
                  <span className="font-mono text-[11px] font-medium text-blue-600 dark:text-blue-400">
                    STEP {item.step}
                  </span>
                  <h4 className="mt-1 text-sm font-semibold text-foreground">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-full border border-border px-4 text-xs font-medium text-foreground hover:bg-muted cursor-pointer"
              >
                Close
              </button>
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center rounded-full bg-blue-600 px-5 text-xs font-medium text-white hover:bg-blue-700"
              >
                Create your workspace
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
