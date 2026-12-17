"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FolderKanban,
  Link2,
  MessageSquare,
  FileCheck2,
  Copy,
  Check,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";

const STEP_DURATION_MS = 5500;

const steps = [
  {
    id: 0,
    title: "Create a Dedicated Project",
    description:
      "Set up a clean project workspace in seconds with a clear description, status, timeline, and client profile.",
    icon: FolderKanban,
  },
  {
    id: 1,
    title: "Invite Your Client With One Link",
    description:
      "Generate a private, expiring invitation link. Your client verifies their identity and lands directly inside their project — no complicated dashboard.",
    icon: Link2,
  },
  {
    id: 2,
    title: "Collaborate in Real Time",
    description:
      "Discuss revisions in project-specific messaging and assign clear tasks with priorities and deadlines for both sides.",
    icon: MessageSquare,
  },
  {
    id: 3,
    title: "Deliver & Archive Files Privately",
    description:
      "Upload proposals, assets, and final builds to a private project repository with clear filenames, sizes, and upload dates.",
    icon: FileCheck2,
  },
];

function StepPreview({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div className="flex h-full flex-col justify-between p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400">
              New Project
            </span>
            <h4 className="mt-0.5 text-base font-semibold text-foreground">
              Northstar Brand &amp; Web Redesign
            </h4>
          </div>
          <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
            Active
          </span>
        </div>

        <div className="my-5 space-y-3">
          <div className="rounded-xl border border-border bg-background p-3.5">
            <div className="text-[11px] text-muted-foreground">Client</div>
            <div className="mt-0.5 text-sm font-medium text-foreground">
              Northstar Labs · Clara Jensen
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-background p-3.5">
              <div className="text-[11px] text-muted-foreground">Deadline</div>
              <div className="mt-0.5 text-sm font-medium text-foreground">
                May 24, 2026
              </div>
            </div>
            <div className="rounded-xl border border-border bg-background p-3.5">
              <div className="text-[11px] text-muted-foreground">
                Participants
              </div>
              <div className="mt-0.5 text-sm font-medium text-foreground">
                You + 1 Client
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-2.5 text-xs text-muted-foreground">
          <span>Workspace ready · Overview, Messages, Tasks, Files</span>
          <span className="font-medium text-blue-600 dark:text-blue-400">
            Created
          </span>
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="flex h-full flex-col justify-center p-6 sm:p-8">
        <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-background p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-400">
            <ShieldCheck className="h-4 w-4" />
            Private Client Invitation
          </div>
          <h4 className="mt-2 text-base font-semibold text-foreground">
            Invite Clara Jensen to Northstar Redesign
          </h4>
          <p className="mt-1 text-xs text-muted-foreground">
            Single-use expiring token bound to clara@northstar.io. Access is
            restricted strictly to this project.
          </p>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2">
            <span className="truncate font-mono text-[11px] text-muted-foreground">
              https://shipdesk.space/invite/9f8a2c4e...
            </span>
            <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-blue-600 px-3 py-1 text-[11px] font-medium text-white">
              <Copy className="h-3 w-3" /> Copy Link
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Expires in 7 days</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              Email verified on accept
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="flex h-full flex-col justify-between p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <span className="text-sm font-semibold text-foreground">
            Project Thread &amp; Tasks
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Realtime synced
          </span>
        </div>

        <div className="my-4 space-y-3">
          <div className="rounded-xl border border-border bg-background p-3.5 text-xs">
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">Clara Jensen</span>
              <span>2m ago</span>
            </div>
            <p className="mt-1 text-muted-foreground">
              The updated navigation feels super clean. Approved on my end!
            </p>
          </div>
          <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Check className="h-3.5 w-3.5 text-blue-600" />
                Task marked Done: Homepage Navigation Review
              </span>
              <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400">
                HIGH
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-muted-foreground">
          Write a message to Clara...
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between p-6 sm:p-8">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="text-sm font-semibold text-foreground">
          Private Project Files
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground">
          <Upload className="h-3 w-3 text-blue-600" /> Upload File
        </span>
      </div>

      <div className="my-4 space-y-2.5">
        {[
          {
            name: "Northstar-Brand-Guidelines-v2.pdf",
            meta: "PDF · 4.2 MB · Uploaded today",
          },
          {
            name: "Homepage-Components.fig",
            meta: "FIG · 18.6 MB · Uploaded yesterday",
          },
          {
            name: "Launch-Checklist-Signed.docx",
            meta: "DOCX · 820 KB · May 14",
          },
        ].map((f) => (
          <div
            key={f.name}
            className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5"
          >
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-foreground">
                {f.name}
              </div>
              <div className="text-[11px] text-muted-foreground">{f.meta}</div>
            </div>
            <span className="ml-3 shrink-0 rounded-md bg-muted px-2 py-1 text-[10px] font-medium text-foreground">
              Download
            </span>
          </div>
        ))}
      </div>

      <div className="text-[11px] text-muted-foreground">
        Stored in private buckets · Short-lived signed download URLs
      </div>
    </div>
  );
}

export function FeatureShowcase() {
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % steps.length);
    }, STEP_DURATION_MS);
    return () => clearInterval(timer);
  }, [activeIndex]);

  return (
    <section id="features" className="border-b border-border">
      {/* Header Band */}
      <BlurFade inView className="border-b border-border px-4 py-14 text-center sm:px-8">
        <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
          Simple. Seamless. Smart.
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground sm:text-base">
          Discover how ShipDesk turns fragmented client work into a calm,
          structured workflow in four simple steps.
        </p>
      </BlurFade>

      {/* 2-Column Split */}
      <div className="grid grid-cols-1 items-center gap-8 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-12">
        {/* Left: 4 Auto-Advancing Accordion Items */}
        <div className="space-y-3 lg:col-span-5">
          {steps.map((step, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "relative w-full overflow-hidden rounded-xl text-left transition-all duration-200 cursor-pointer",
                  isActive
                    ? "border border-border bg-card p-5 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.1)] dark:shadow-[0_6px_24px_-8px_rgba(0,0,0,0.6)]"
                    : "border border-transparent px-5 py-3.5 hover:bg-surface"
                )}
              >
                <div className="text-[15px] font-semibold tracking-tight text-foreground">
                  {step.title}
                </div>

                {isActive && (
                  <>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                      {step.description}
                    </p>
                    {/* Animated royal-blue progress bar along bottom edge */}
                    <div className="absolute inset-x-0 bottom-0 h-[2.5px] bg-muted">
                      <motion.div
                        key={`progress-${activeIndex}`}
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{
                          duration: STEP_DURATION_MS / 1000,
                          ease: "linear",
                        }}
                        className="h-full bg-blue-600"
                      />
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Framed Cross-Fading Preview Panel with official BorderBeam */}
        <div className="lg:col-span-7">
          <div className="relative h-[340px] overflow-hidden rounded-2xl border border-border bg-surface shadow-xs sm:h-[380px]">
            <BorderBeam size={180} duration={8} colorFrom="#3b82f6" colorTo="#93c5fd" />
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="h-full"
              >
                <StepPreview step={activeIndex} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
