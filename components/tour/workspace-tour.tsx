"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  X,
} from "lucide-react";
import { AiLiquidOrb } from "@/components/ai/ai-liquid-orb";
import { completeWorkspaceTourAction } from "@/features/settings/actions";
import { playTaskComplete, playUiTick } from "@/lib/audio/sound-cues";
import { cn } from "@/lib/utils";

interface TourStep {
  id: string;
  targetId?: string;
  title: string;
  description: string;
  tip?: string;
  placement?: "bottom" | "right" | "top" | "left" | "center";
  showOrb?: boolean;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface WorkspaceTourContextValue {
  isOpen: boolean;
  startTour: () => void;
}

const WorkspaceTourContext = React.createContext<WorkspaceTourContextValue>({
  isOpen: false,
  startTour: () => {},
});

export function useWorkspaceTour() {
  return React.useContext(WorkspaceTourContext);
}

function buildSteps(
  studioName: string,
  firstName: string,
  isClientOnly: boolean
): TourStep[] {
  if (isClientOnly) {
    return [
      {
        id: "welcome",
        title: `Welcome to ShipDesk, ${firstName}`,
        description:
          "Your calm client portal for tracking deliverables, messaging your studio in real time, and downloading private project files.",
        placement: "center",
        showOrb: true,
      },
      {
        id: "search",
        targetId: "tour-search",
        title: "Instant Quick Search",
        description:
          "Jump straight to any shared project or page in milliseconds without hunting through menus.",
        tip: "Press ⌘K (or Ctrl+K) anytime",
        placement: "bottom",
      },
      {
        id: "sidebar",
        targetId: "tour-sidebar-nav",
        title: "Your Shared Projects",
        description:
          "Open any project you've been invited to from the sidebar. Unread message counts appear right next to each project.",
        placement: "right",
      },
      {
        id: "notifications",
        targetId: "tour-notifications",
        title: "Stay in Sync",
        description:
          "The bell lights up whenever your studio posts an update or reply, so nothing slips through the cracks.",
        placement: "bottom",
      },
      {
        id: "references",
        title: "Mention People & Link Files",
        description:
          "Inside any project chat or task, type @ to mention a teammate or # to link a deliverable directly as a clickable file chip.",
        tip: "@ for teammates · # for project files",
        placement: "center",
      },
      {
        id: "account",
        targetId: "tour-user-menu",
        title: "Theme, Account & Replay",
        description:
          "Switch between light and dark mode, manage your account, or replay this 6-step tour anytime from your user menu.",
        placement: "top",
      },
    ];
  }

  return [
    {
      id: "welcome",
      title: `Welcome to ${studioName}`,
      description:
        "Everything you need to run client projects calmly — Gantt timelines, Kanban boards, real-time chat, and a private file vault in one place.",
      placement: "center",
      showOrb: true,
    },
    {
      id: "search",
      targetId: "tour-search",
      title: "Global Quick Search",
      description:
        "Jump straight to any active project, client, or workspace page from anywhere in ShipDesk.",
      tip: "Press ⌘K (or Ctrl+K) anytime",
      placement: "bottom",
    },
    {
      id: "sidebar",
      targetId: "tour-sidebar-nav",
      title: "Navigate Your Studio",
      description:
        "Switch cleanly between Dashboard, Clients, Projects, Nivo Reports, and ShipDesk AI — with your active projects pinned right below.",
      placement: "right",
    },
    {
      id: "kpis",
      targetId: "tour-dashboard-kpis",
      title: "Studio Pulse & Velocity",
      description:
        "Monitor active workspaces, outstanding deliverables, 7-day deadlines, and unread client replies at a glance.",
      placement: "bottom",
    },
    {
      id: "new-project",
      targetId: "tour-new-project",
      title: "Launch a Client Workspace",
      description:
        "Spin up a private project with Timeline, Kanban, @mention & #file Chat, and invite your client with a single link.",
      placement: "bottom",
    },
    {
      id: "settings",
      targetId: "tour-user-menu",
      title: "Profile, Connectors & Replay",
      description:
        "Update your avatar, theme, Resend email alerts, and studio connectors — or replay this tour anytime from your user menu.",
      placement: "top",
    },
  ];
}

const CARD_WIDTH = 344;
const CARD_ESTIMATED_HEIGHT = 232;
const VIEWPORT_MARGIN = 16;
const SPOTLIGHT_PAD = 8;

function computeCardPosition(
  rect: SpotlightRect | null,
  preferred: TourStep["placement"],
  vw: number,
  vh: number
): { top: number; left: number; centered: boolean } {
  if (!rect || preferred === "center" || vw < 640) {
    return {
      top: Math.max(VIEWPORT_MARGIN, (vh - CARD_ESTIMATED_HEIGHT) / 2),
      left: Math.max(VIEWPORT_MARGIN, (vw - Math.min(CARD_WIDTH, vw - 32)) / 2),
      centered: true,
    };
  }

  const gap = 16;
  const maxLeft = vw - CARD_WIDTH - VIEWPORT_MARGIN;
  const maxTop = vh - CARD_ESTIMATED_HEIGHT - VIEWPORT_MARGIN;

  let top = rect.top + rect.height + gap;
  let left = rect.left;

  if (preferred === "right") {
    const rightSpace = vw - (rect.left + rect.width + gap);
    if (rightSpace >= CARD_WIDTH + VIEWPORT_MARGIN) {
      left = rect.left + rect.width + gap;
      top = rect.top;
    } else {
      top = rect.top + rect.height + gap;
      left = rect.left;
    }
  } else if (preferred === "top") {
    const topSpace = rect.top - gap;
    if (topSpace >= CARD_ESTIMATED_HEIGHT + VIEWPORT_MARGIN) {
      top = rect.top - CARD_ESTIMATED_HEIGHT - gap;
      left = rect.left;
    } else {
      left = rect.left + rect.width + gap;
      top = rect.top - 120;
    }
  } else if (preferred === "left") {
    if (rect.left - gap >= CARD_WIDTH + VIEWPORT_MARGIN) {
      left = rect.left - CARD_WIDTH - gap;
      top = rect.top;
    }
  } else {
    // bottom
    const bottomSpace = vh - (rect.top + rect.height + gap);
    if (bottomSpace >= CARD_ESTIMATED_HEIGHT + VIEWPORT_MARGIN) {
      top = rect.top + rect.height + gap;
      left = rect.left + rect.width / 2 - CARD_WIDTH / 2;
    } else {
      top = rect.top - CARD_ESTIMATED_HEIGHT - gap;
      left = rect.left + rect.width / 2 - CARD_WIDTH / 2;
    }
  }

  return {
    top: Math.min(Math.max(VIEWPORT_MARGIN, top), Math.max(VIEWPORT_MARGIN, maxTop)),
    left: Math.min(Math.max(VIEWPORT_MARGIN, left), Math.max(VIEWPORT_MARGIN, maxLeft)),
    centered: false,
  };
}

export function WorkspaceTourProvider({
  children,
  studioName,
  firstName,
  userId,
  initialTourCompleted,
  isClientOnly = false,
}: {
  children: React.ReactNode;
  studioName: string;
  firstName: string;
  userId: string;
  initialTourCompleted: boolean;
  isClientOnly?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const storageKey = `shipdesk:tour-completed:${userId}`;

  const steps = React.useMemo(
    () => buildSteps(studioName, firstName, isClientOnly),
    [studioName, firstName, isClientOnly]
  );

  const [isOpen, setIsOpen] = React.useState(false);
  const [stepIndex, setStepIndex] = React.useState(0);
  const [targetRect, setTargetRect] = React.useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = React.useState({ w: 1280, h: 800 });

  const markCompleted = React.useCallback(() => {
    try {
      window.localStorage.setItem(storageKey, "1");
    } catch {
      // Ignore storage errors
    }
    void completeWorkspaceTourAction();
  }, [storageKey]);

  const closeTour = React.useCallback(
    (finished = false) => {
      if (finished) playTaskComplete();
      else playUiTick();
      setIsOpen(false);
      markCompleted();
    },
    [markCompleted]
  );

  const startTour = React.useCallback(() => {
    playUiTick();
    if (!isClientOnly && pathname !== "/dashboard") {
      router.push("/dashboard");
    }
    setStepIndex(0);
    setIsOpen(true);
  }, [isClientOnly, pathname, router]);

  // Auto-launch once for first-time users (after onboarding or first portal entry)
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const hasWelcomeParam = params.get("welcome") === "1";

    let locallyCompleted = false;
    try {
      locallyCompleted = window.localStorage.getItem(storageKey) === "1";
    } catch {
      locallyCompleted = false;
    }

    const shouldAutoStart =
      hasWelcomeParam ||
      (!initialTourCompleted &&
        !locallyCompleted &&
        (isClientOnly
          ? pathname.startsWith("/projects") || pathname === "/dashboard"
          : pathname === "/dashboard"));

    if (!shouldAutoStart) return;

    if (hasWelcomeParam) {
      params.delete("welcome");
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}`;
      window.history.replaceState(null, "", nextUrl);
    }

    const timer = window.setTimeout(() => {
      setStepIndex(0);
      setIsOpen(true);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [initialTourCompleted, isClientOnly, pathname, storageKey]);

  const activeStep = steps[stepIndex] ?? steps[0];

  // Measure target element & keep spotlight locked on resize / scroll
  const measureTarget = React.useCallback(() => {
    if (typeof window === "undefined") return;
    setViewport({ w: window.innerWidth, h: window.innerHeight });

    if (!activeStep?.targetId) {
      setTargetRect(null);
      return;
    }

    const el = document.querySelector<HTMLElement>(
      `[data-tour-id="${activeStep.targetId}"]`
    );
    if (!el) {
      setTargetRect(null);
      return;
    }

    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) {
      setTargetRect(null);
      return;
    }

    setTargetRect({
      top: Math.max(4, r.top - SPOTLIGHT_PAD),
      left: Math.max(4, r.left - SPOTLIGHT_PAD),
      width: r.width + SPOTLIGHT_PAD * 2,
      height: r.height + SPOTLIGHT_PAD * 2,
    });
  }, [activeStep]);

  React.useEffect(() => {
    if (!isOpen) return;

    if (activeStep?.targetId) {
      const el = document.querySelector<HTMLElement>(
        `[data-tour-id="${activeStep.targetId}"]`
      );
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }

    measureTarget();
    const raf = window.requestAnimationFrame(measureTarget);
    const settle = window.setTimeout(measureTarget, 220);

    window.addEventListener("resize", measureTarget, { passive: true });
    window.addEventListener("scroll", measureTarget, {
      passive: true,
      capture: true,
    });

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget, { capture: true });
    };
  }, [isOpen, activeStep, measureTarget]);

  const handleNext = React.useCallback(() => {
    if (stepIndex >= steps.length - 1) {
      closeTour(true);
    } else {
      playUiTick();
      setStepIndex((prev) => prev + 1);
    }
  }, [stepIndex, steps.length, closeTour]);

  const handleBack = React.useCallback(() => {
    if (stepIndex > 0) {
      playUiTick();
      setStepIndex((prev) => prev - 1);
    }
  }, [stepIndex]);

  // Keyboard navigation while tour is open
  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeTour(false);
      } else if (e.key === "ArrowRight" || e.key === "Enter") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleBack();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeTour, handleNext, handleBack]);

  const cardPos = React.useMemo(
    () =>
      computeCardPosition(
        targetRect,
        activeStep?.placement,
        viewport.w,
        viewport.h
      ),
    [targetRect, activeStep?.placement, viewport.w, viewport.h]
  );

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  return (
    <WorkspaceTourContext.Provider value={{ isOpen, startTour }}>
      {children}

      <AnimatePresence>
        {isOpen && activeStep && (
          <motion.div
            key="workspace-tour-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100]"
            role="dialog"
            aria-modal="true"
            aria-label="ShipDesk product tour"
          >
            {/* Full-screen dimmed backdrop with spring-animated SVG cutout */}
            <svg
              className="pointer-events-auto fixed inset-0 h-full w-full"
              onClick={() => closeTour(false)}
              aria-hidden="true"
            >
              <defs>
                <mask id="shipdesk-tour-mask">
                  <rect width="100%" height="100%" fill="white" />
                  {targetRect && (
                    <motion.rect
                      initial={false}
                      animate={{
                        x: targetRect.left,
                        y: targetRect.top,
                        width: targetRect.width,
                        height: targetRect.height,
                      }}
                      transition={{ type: "spring", bounce: 0, duration: 0.35 }}
                      rx={14}
                      ry={14}
                      fill="black"
                    />
                  )}
                </mask>
              </defs>
              <rect
                width="100%"
                height="100%"
                fill="rgba(0, 0, 0, 0.56)"
                mask="url(#shipdesk-tour-mask)"
              />
            </svg>

            {/* Crisp Highlight Ring around Active Target */}
            {targetRect && (
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                  top: targetRect.top,
                  left: targetRect.left,
                  width: targetRect.width,
                  height: targetRect.height,
                }}
                transition={{ type: "spring", bounce: 0, duration: 0.35 }}
                className="pointer-events-none fixed rounded-[14px] ring-2 ring-blue-500/75 shadow-[0_0_0_4px_rgba(59,130,246,0.18)]"
              />
            )}

            {/* Apple Frosted Tour Popover Card */}
            <motion.div
              key={activeStep.id}
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                top: cardPos.top,
                left: cardPos.left,
              }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              style={{ width: Math.min(CARD_WIDTH, viewport.w - 32) }}
              className="fixed z-[101] overflow-hidden rounded-2xl border border-border/80 bg-popover/95 p-5 shadow-2xl backdrop-blur-xl backdrop-saturate-[180%]"
            >
              {/* Header: Step Progress + Close */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  {steps.map((s, idx) => (
                    <span
                      key={s.id}
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-300",
                        idx === stepIndex
                          ? "w-5 bg-foreground"
                          : idx < stepIndex
                            ? "w-2 bg-emerald-500"
                            : "w-2 bg-muted-foreground/25"
                      )}
                    />
                  ))}
                  <span className="ml-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                    {stepIndex + 1}/{steps.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => closeTour(false)}
                  aria-label="Close tour"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface hover:text-foreground active:scale-[0.94] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Body */}
              <div className="mt-4">
                {activeStep.showOrb && (
                  <div className="mb-3 flex items-center gap-3">
                    <AiLiquidOrb size={46} className="shrink-0" />
                    <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-blue-600 dark:text-blue-400">
                      <Sparkles className="h-2.5 w-2.5" />
                      Quick Tour
                    </span>
                  </div>
                )}

                <h3 className="text-[15px] font-semibold tracking-[-0.02em] text-foreground">
                  {activeStep.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {activeStep.description}
                </p>

                {activeStep.tip && (
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-surface/80 px-2.5 py-1 font-mono text-[10.5px] text-foreground/85">
                    {activeStep.tip}
                  </div>
                )}
              </div>

              {/* Footer Controls */}
              <div className="mt-5 flex items-center justify-between gap-2 border-t border-border/60 pt-3.5">
                <button
                  type="button"
                  onClick={() => closeTour(false)}
                  className="text-xs font-medium text-muted-foreground transition hover:text-foreground cursor-pointer"
                >
                  Skip
                </button>

                <div className="flex items-center gap-1.5">
                  {!isFirst && (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="inline-flex h-8 items-center gap-1 rounded-xl border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground transition hover:bg-surface active:scale-[0.97] cursor-pointer"
                    >
                      <ArrowLeft className="h-3 w-3" />
                      <span>Back</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-foreground px-3.5 text-xs font-medium text-background shadow-xs transition hover:opacity-90 active:scale-[0.97] cursor-pointer"
                  >
                    {isFirst ? (
                      <>
                        <span>Start tour</span>
                        <ArrowRight className="h-3 w-3" />
                      </>
                    ) : isLast ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Done</span>
                      </>
                    ) : (
                      <>
                        <span>Next</span>
                        <ArrowRight className="h-3 w-3" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </WorkspaceTourContext.Provider>
  );
}
