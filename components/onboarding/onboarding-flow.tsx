"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, AnimatePresence, useAnimationControls } from "motion/react";
import {
  Code2,
  Palette,
  PenTool,
  Briefcase,
  ArrowRight,
  ArrowLeft,
  Check,
  Sun,
  Moon,
  Rocket,
  Sparkles,
  CornerDownLeft,
  Users,
  Layers,
  Zap,
} from "lucide-react";
import { completeOnboardingAction } from "@/features/onboarding/actions";
import { AuthToast, type AuthToastMessage } from "@/components/auth/auth-toast";
import { LiveStudioPreview } from "./live-studio-preview";
import { StudioLaunchLoader } from "./studio-loader";
import { REPLACED_TOOLS, ToolBrandIcon } from "./tool-icons";
import { BrandLogo } from "@/components/marketing/brand-logo";
import { LineShadowText } from "@/components/ui/line-shadow-text";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { ShimmerButton } from "@/components/magicui/shimmer-button";
import { BlurFade } from "@/components/magicui/blur-fade";
import { ACCENT_MAP, type AccentColor } from "@/lib/accent";
import { cn } from "@/lib/utils";

const TOTAL_STEPS = 6;
type StepNum = 1 | 2 | 3 | 4 | 5 | 6;

const DISCIPLINES = [
  {
    key: "1",
    id: "Software Development",
    label: "Software Engineering",
    desc: "Web apps, APIs, mobile & full-stack builds",
    icon: Code2,
  },
  {
    key: "2",
    id: "Product & UI Design",
    label: "Product & UI Design",
    desc: "Interfaces, prototypes & design systems",
    icon: Palette,
  },
  {
    key: "3",
    id: "Brand & Creative",
    label: "Brand & Creative",
    desc: "Identity, art direction & visual assets",
    icon: PenTool,
  },
  {
    key: "4",
    id: "Consulting & Strategy",
    label: "Consulting & Strategy",
    desc: "Advisory, audits & ongoing retainers",
    icon: Briefcase,
  },
];

const CLIENT_VOLUMES: {
  key: string;
  id: "1-2" | "3-5" | "6+";
  label: string;
  sub: string;
  icon: typeof Users;
}[] = [
  {
    key: "1",
    id: "1-2",
    label: "1–2 active clients",
    sub: "Deep, high-touch solo focus",
    icon: Zap,
  },
  {
    key: "2",
    id: "3-5",
    label: "3–5 active clients",
    sub: "Steady independent studio roster",
    icon: Users,
  },
  {
    key: "3",
    id: "6+",
    label: "6+ active clients",
    sub: "High-velocity multi-project pipeline",
    icon: Layers,
  },
];

const PROJECT_PRESETS = [
  { client: "Northstar Labs", project: "Website Redesign" },
  { client: "Kova Studio", project: "Mobile App MVP" },
  { client: "Lumen Brand", project: "Brand Identity System" },
];

export function OnboardingFlow({
  defaultFullName,
  defaultStudioName,
  userEmail,
  avatarUrl,
}: {
  defaultFullName: string;
  defaultStudioName: string;
  userEmail: string;
  avatarUrl: string | null;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const [step, setStep] = React.useState<StepNum>(1);
  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [xpPop, setXpPop] = React.useState<number>(0);

  const [studioName, setStudioName] = React.useState(defaultStudioName);
  const [discipline, setDiscipline] = React.useState(DISCIPLINES[0].id);
  const [clientVolume, setClientVolume] = React.useState<"1-2" | "3-5" | "6+">(
    "1-2"
  );
  const [replacedTools, setReplacedTools] = React.useState<string[]>([
    "WhatsApp",
    "Google Drive",
  ]);
  const [accent, setAccent] = React.useState<AccentColor>("blue");
  const [clientName, setClientName] = React.useState("");
  const [projectName, setProjectName] = React.useState("");

  const [launching, setLaunching] = React.useState(false);
  const [toast, setToast] = React.useState<AuthToastMessage | null>(null);
  const shakeControls = useAnimationControls();

  const initials = React.useMemo(() => {
    return (
      defaultFullName
        .trim()
        .split(/\s+/)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("")
        .slice(0, 2) || "MS"
    );
  }, [defaultFullName]);

  const firstName = defaultFullName.trim().split(/\s+/)[0] || "there";

  const triggerShake = React.useCallback(
    (errorText: string) => {
      setToast({ id: Date.now(), type: "error", text: errorText });
      void shakeControls.start({
        x: [0, -13, 11, -8, 5, -3, 0],
        transition: { duration: 0.48, ease: [0.36, 0.07, 0.19, 0.97] },
      });
    },
    [shakeControls]
  );

  const goTo = React.useCallback((next: StepNum, dir: 1 | -1) => {
    setToast(null);
    setDirection(dir);
    setStep(next);
    if (dir === 1) {
      setXpPop((n) => n + 1);
    }
  }, []);

  const handleNext = React.useCallback(() => {
    if (step === 1) {
      if (studioName.trim().length < 2) {
        triggerShake("Give your studio a name (at least 2 characters).");
        return;
      }
      goTo(2, 1);
      return;
    }
    if (step < TOTAL_STEPS) {
      goTo((step + 1) as StepNum, 1);
    }
  }, [step, studioName, triggerShake, goTo]);

  const handleBack = React.useCallback(() => {
    if (step > 1) {
      goTo((step - 1) as StepNum, -1);
    }
  }, [step, goTo]);

  const selectDiscipline = React.useCallback(
    (id: string) => {
      setDiscipline(id);
      setTimeout(() => goTo(3, 1), 260);
    },
    [goTo]
  );

  const selectVolume = React.useCallback(
    (id: "1-2" | "3-5" | "6+") => {
      setClientVolume(id);
      setTimeout(() => goTo(4, 1), 260);
    },
    [goTo]
  );

  const toggleTool = (id: string) => {
    setReplacedTools((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Power-user keyboard shortcuts (1-4 quick pick, Esc back, Enter continue on non-input steps)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (launching) return;
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";

      if (e.key === "Escape" && step > 1) {
        handleBack();
        return;
      }

      if (isInput) return;

      if (step === 2) {
        const match = DISCIPLINES.find((d) => d.key === e.key);
        if (match) selectDiscipline(match.id);
      } else if (step === 3) {
        const match = CLIENT_VOLUMES.find((v) => v.key === e.key);
        if (match) selectVolume(match.id);
      } else if (e.key === "Enter" && step < TOTAL_STEPS) {
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [launching, step, handleBack, handleNext, selectDiscipline, selectVolume]);

  const handleLaunch = async (skipProject = false) => {
    if (studioName.trim().length < 2) {
      goTo(1, -1);
      triggerShake("Give your studio a name (at least 2 characters).");
      return;
    }

    setToast(null);
    setLaunching(true);

    const [result] = await Promise.all([
      completeOnboardingAction({
        fullName: defaultFullName,
        studioName: studioName.trim(),
        discipline,
        clientVolume,
        replacedTools,
        accentColor: accent,
        clientName: skipProject ? "" : clientName.trim(),
        projectName: skipProject ? "" : projectName.trim(),
      }),
      new Promise((resolve) => setTimeout(resolve, 3300)),
    ]);

    if (result.error) {
      setLaunching(false);
      triggerShake(result.error);
      return;
    }

    router.push("/dashboard?welcome=1");
    router.refresh();
  };

  if (launching) {
    return (
      <StudioLaunchLoader
        studioName={studioName.trim() || "Your Studio"}
        replacedTools={replacedTools}
        accentColor={accent}
        projectName={projectName.trim()}
        clientName={clientName.trim()}
        avatarUrl={avatarUrl}
        initials={initials}
      />
    );
  }

  const readiness = Math.round((step / TOTAL_STEPS) * 100);
  const palette = ACCENT_MAP[accent];
  const studioSlug =
    studioName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "your-studio";

  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <AuthToast toast={toast} />

      <div className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-2">
        {/* LEFT HALF: One-Question-At-A-Time Gamified Editorial Flow */}
        <div className="flex flex-col justify-between px-6 py-7 sm:px-12 xl:px-16">
          {/* Top Bar: LineShadowText Brand + User Photo + Readiness XP Meter */}
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <BrandLogo showWordmark={false} />
                <span className="text-base font-bold tracking-tight text-foreground">
                  Ship
                  <LineShadowText
                    shadowColor={
                      resolvedTheme === "light" ? "#2563eb" : "#60a5fa"
                    }
                    className="italic"
                  >
                    Desk
                  </LineShadowText>
                </span>
              </div>

              {/* User Photo + Animated XP Readiness Pill */}
              <div className="relative inline-flex items-center gap-2.5 rounded-full border border-border bg-surface/80 py-1 pr-3 pl-1.5 shadow-2xs">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background text-[11px] font-semibold text-foreground">
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={defaultFullName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </span>
                <div className="hidden text-left sm:block">
                  <div className="text-[11px] font-semibold leading-tight text-foreground">
                    {firstName}
                  </div>
                  <div className="max-w-[130px] truncate text-[10px] text-muted-foreground">
                    {userEmail}
                  </div>
                </div>
                <span
                  className={cn(
                    "ml-0.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold",
                    palette.soft,
                    palette.text
                  )}
                >
                  <Sparkles className="h-2.5 w-2.5" />
                  <NumberTicker value={readiness} suffix="%" />
                </span>

                {/* Floating +XP micro-burst on step completion */}
                <AnimatePresence>
                  {xpPop > 0 && (
                    <motion.span
                      key={xpPop}
                      initial={{ opacity: 0, y: 6, scale: 0.85 }}
                      animate={{ opacity: [0, 1, 0], y: -22, scale: 1 }}
                      transition={{ duration: 0.9, ease: "easeOut" }}
                      className={cn(
                        "pointer-events-none absolute -top-2 right-2 font-mono text-[10px] font-bold",
                        palette.text
                      )}
                    >
                      +17%
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Segmented Gamified Progress Bar (6 crisp segments) */}
            <div className="mt-6 grid grid-cols-6 gap-1.5">
              {Array.from({ length: TOTAL_STEPS }).map((_, i) => {
                const segNum = i + 1;
                const filled = segNum <= step;
                return (
                  <button
                    key={segNum}
                    type="button"
                    aria-label={`Go to step ${segNum}`}
                    onClick={() => {
                      if (segNum < step) goTo(segNum as StepNum, -1);
                    }}
                    className={cn(
                      "h-1.5 overflow-hidden rounded-full bg-muted transition-all",
                      segNum < step ? "cursor-pointer" : "cursor-default"
                    )}
                  >
                    <motion.div
                      initial={false}
                      animate={{ width: filled ? "100%" : "0%" }}
                      transition={{ type: "spring", stiffness: 260, damping: 28 }}
                      className={cn("h-full rounded-full", palette.dot)}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* CENTER: Single Focused Question Stage */}
          <motion.div
            animate={shakeControls}
            className="mx-auto my-10 w-full max-w-[460px]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {/* STEP 1: Studio Name ONLY */}
              {step === 1 && (
                <motion.div
                  key="q-1"
                  initial={{ opacity: 0, y: direction * 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: direction * -20 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-7"
                >
                  <BlurFade>
                    <span
                      className={cn(
                        "font-mono text-[11px] font-semibold tracking-wider uppercase",
                        palette.text
                      )}
                    >
                      01 / 06 · Name your headquarters
                    </span>
                    <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-[34px] sm:leading-[1.12]">
                      What should we call your studio?
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Your clients will see this clean studio identity when they
                      open their private project workspace.
                    </p>
                  </BlurFade>

                  <div className="space-y-3">
                    <input
                      autoFocus
                      type="text"
                      value={studioName}
                      onChange={(e) => setStudioName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleNext();
                      }}
                      placeholder="e.g. Victor's Studio"
                      className="h-14 w-full rounded-2xl border border-border bg-card px-5 text-lg font-medium tracking-tight text-foreground placeholder:text-muted-foreground/50 shadow-sm transition focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 focus:outline-none"
                    />
                    <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
                      <span className="font-mono text-[11px]">
                        shipdesk.space/
                        <span className="text-foreground">{studioSlug}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px]">
                        Press{" "}
                        <kbd className="inline-flex items-center gap-0.5 rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                          Enter <CornerDownLeft className="h-2.5 w-2.5" />
                        </kbd>
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: Primary Craft ONLY (auto-advances on pick or key 1-4) */}
              {step === 2 && (
                <motion.div
                  key="q-2"
                  initial={{ opacity: 0, y: direction * 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: direction * -20 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <BlurFade>
                    <span
                      className={cn(
                        "font-mono text-[11px] font-semibold tracking-wider uppercase",
                        palette.text
                      )}
                    >
                      02 / 06 · Your craft
                    </span>
                    <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-[34px] sm:leading-[1.12]">
                      What kind of work do you deliver?
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Pick one — or press{" "}
                      <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                        1–4
                      </kbd>{" "}
                      on your keyboard.
                    </p>
                  </BlurFade>

                  <div className="space-y-2.5">
                    {DISCIPLINES.map((item) => {
                      const selected = discipline === item.id;
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          whileHover={{ x: 4 }}
                          whileTap={{ scale: 0.985 }}
                          onClick={() => selectDiscipline(item.id)}
                          className={cn(
                            "group flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition cursor-pointer",
                            selected
                              ? cn(palette.border, palette.soft)
                              : "border-border bg-card hover:border-zinc-500/40 hover:bg-surface"
                          )}
                        >
                          <div className="flex items-center gap-3.5">
                            <span
                              className={cn(
                                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition",
                                selected
                                  ? palette.bg
                                  : "border border-border bg-surface text-muted-foreground group-hover:text-foreground"
                              )}
                            >
                              <item.icon className="h-4.5 w-4.5" />
                            </span>
                            <div>
                              <div className="text-sm font-semibold text-foreground">
                                {item.label}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {item.desc}
                              </div>
                            </div>
                          </div>

                          <kbd className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-background font-mono text-[11px] font-medium text-muted-foreground">
                            {item.key}
                          </kbd>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* STEP 3: Active Client Volume ONLY (auto-advances on pick or key 1-3) */}
              {step === 3 && (
                <motion.div
                  key="q-3"
                  initial={{ opacity: 0, y: direction * 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: direction * -20 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <BlurFade>
                    <span
                      className={cn(
                        "font-mono text-[11px] font-semibold tracking-wider uppercase",
                        palette.text
                      )}
                    >
                      03 / 06 · Client roster
                    </span>
                    <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-[34px] sm:leading-[1.12]">
                      How many clients do you juggle at once?
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                      We tailor your dashboard density to match your rhythm.
                    </p>
                  </BlurFade>

                  <div className="space-y-2.5">
                    {CLIENT_VOLUMES.map((item) => {
                      const selected = clientVolume === item.id;
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          whileHover={{ x: 4 }}
                          whileTap={{ scale: 0.985 }}
                          onClick={() => selectVolume(item.id)}
                          className={cn(
                            "group flex w-full items-center justify-between rounded-2xl border px-4 py-4 text-left transition cursor-pointer",
                            selected
                              ? cn(palette.border, palette.soft)
                              : "border-border bg-card hover:border-zinc-500/40 hover:bg-surface"
                          )}
                        >
                          <div className="flex items-center gap-3.5">
                            <span
                              className={cn(
                                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                                selected
                                  ? palette.bg
                                  : "border border-border bg-surface text-muted-foreground group-hover:text-foreground"
                              )}
                            >
                              <item.icon className="h-4.5 w-4.5" />
                            </span>
                            <div>
                              <div className="text-sm font-semibold text-foreground">
                                {item.label}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {item.sub}
                              </div>
                            </div>
                          </div>

                          <kbd className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-background font-mono text-[11px] font-medium text-muted-foreground">
                            {item.key}
                          </kbd>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* STEP 4: Tools You're Replacing (Real Brand SVG Icons + OrbitingCircles on right!) */}
              {step === 4 && (
                <motion.div
                  key="q-4"
                  initial={{ opacity: 0, y: direction * 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: direction * -20 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <BlurFade>
                    <span
                      className={cn(
                        "font-mono text-[11px] font-semibold tracking-wider uppercase",
                        palette.text
                      )}
                    >
                      04 / 06 · Leave the chaos behind
                    </span>
                    <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-[34px] sm:leading-[1.12]">
                      Which tools are you replacing?
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Select everything you currently juggle with clients.
                    </p>
                  </BlurFade>

                  <div className="grid grid-cols-2 gap-3">
                    {REPLACED_TOOLS.map((tool) => {
                      const selected = replacedTools.includes(tool.id);
                      return (
                        <motion.button
                          key={tool.id}
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => toggleTool(tool.id)}
                          className={cn(
                            "flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition cursor-pointer",
                            selected
                              ? cn(palette.border, palette.soft)
                              : "border-border bg-card hover:bg-surface"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <ToolBrandIcon id={tool.id} className="h-6 w-6" />
                            <div>
                              <div className="text-xs font-semibold text-foreground">
                                {tool.label}
                              </div>
                              <div className="text-[10.5px] text-muted-foreground">
                                → {tool.replaces}
                              </div>
                            </div>
                          </div>
                          <span
                            className={cn(
                              "flex h-4 w-4 items-center justify-center rounded-full border",
                              selected
                                ? cn("border-transparent", palette.bg)
                                : "border-border"
                            )}
                          >
                            {selected && <Check className="h-2.5 w-2.5" />}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* STEP 5: Workspace Vibe (Theme + Persisted Accent) */}
              {step === 5 && (
                <motion.div
                  key="q-5"
                  initial={{ opacity: 0, y: direction * 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: direction * -20 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <BlurFade>
                    <span
                      className={cn(
                        "font-mono text-[11px] font-semibold tracking-wider uppercase",
                        palette.text
                      )}
                    >
                      05 / 06 · Studio finish
                    </span>
                    <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-[34px] sm:leading-[1.12]">
                      Dial in your workspace vibe
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Dark mode is on by default. Your accent persists across
                      every screen.
                    </p>
                  </BlurFade>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: "dark", label: "Studio Dark", icon: Moon },
                      { id: "light", label: "Editorial Light", icon: Sun },
                    ].map((mode) => {
                      const active = resolvedTheme === mode.id;
                      return (
                        <motion.button
                          key={mode.id}
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setTheme(mode.id)}
                          className={cn(
                            "flex items-center justify-between rounded-2xl border p-4 text-left transition cursor-pointer",
                            active
                              ? cn(palette.border, palette.soft)
                              : "border-border bg-card hover:bg-surface"
                          )}
                        >
                          <span className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
                            <mode.icon className="h-4 w-4" />
                            {mode.label}
                          </span>
                          {active && (
                            <Check className={cn("h-4 w-4", palette.text)} />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {Object.values(ACCENT_MAP).map((item) => {
                      const active = accent === item.key;
                      return (
                        <motion.button
                          key={item.key}
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setAccent(item.key)}
                          className={cn(
                            "flex items-center justify-between rounded-2xl border px-4 py-3.5 text-xs font-semibold transition cursor-pointer",
                            active
                              ? cn(item.border, item.soft, "text-foreground")
                              : "border-border bg-card text-muted-foreground hover:bg-surface hover:text-foreground"
                          )}
                        >
                          <span className="flex items-center gap-2.5">
                            <span
                              className={cn(
                                "h-4 w-4 rounded-full",
                                item.swatch
                              )}
                            />
                            <span>{item.label}</span>
                          </span>
                          {active && (
                            <Check className={cn("h-4 w-4", item.text)} />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* STEP 6: Optional First Project Quick-Start */}
              {step === 6 && (
                <motion.div
                  key="q-6"
                  initial={{ opacity: 0, y: direction * 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: direction * -20 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <BlurFade>
                    <span
                      className={cn(
                        "font-mono text-[11px] font-semibold tracking-wider uppercase",
                        palette.text
                      )}
                    >
                      06 / 06 · Optional quick-start
                    </span>
                    <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-[34px] sm:leading-[1.12]">
                      Start with a live project?
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Seed your dashboard now so it opens ready for a private
                      client invite — or skip straight in.
                    </p>
                  </BlurFade>

                  <div className="flex flex-wrap gap-2">
                    {PROJECT_PRESETS.map((preset) => (
                      <button
                        key={preset.project}
                        type="button"
                        onClick={() => {
                          setClientName(preset.client);
                          setProjectName(preset.project);
                        }}
                        className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-blue-500/40 hover:text-foreground cursor-pointer"
                      >
                        + {preset.project}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Client name (e.g. Northstar Labs)"
                      className="h-12 w-full rounded-xl border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground/60 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="Project title (e.g. Website Redesign)"
                      className="h-12 w-full rounded-xl border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground/60 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Clean Step Controls */}
            <div className="mt-9 flex items-center justify-between border-t border-border pt-5">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
              ) : (
                <span className="text-xs text-muted-foreground">
                  Starting for free · $0
                </span>
              )}

              <div className="flex items-center gap-2">
                {step === TOTAL_STEPS && (
                  <button
                    type="button"
                    onClick={() => handleLaunch(true)}
                    className="h-10 rounded-xl px-3.5 text-xs font-medium text-muted-foreground transition hover:text-foreground cursor-pointer"
                  >
                    Skip
                  </button>
                )}

                {step < TOTAL_STEPS ? (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={handleNext}
                    className={cn(
                      "inline-flex h-10 items-center gap-1.5 rounded-xl px-5 text-xs font-medium shadow-xs transition cursor-pointer",
                      palette.bg,
                      palette.bgHover
                    )}
                  >
                    Continue
                    <ArrowRight className="h-3.5 w-3.5" />
                  </motion.button>
                ) : (
                  <ShimmerButton
                    onClick={() => handleLaunch(false)}
                    className={cn(palette.bg, palette.bgHover)}
                  >
                    <Rocket className="h-3.5 w-3.5" />
                    <span>Launch ShipDesk</span>
                  </ShimmerButton>
                )}
              </div>
            </div>
          </motion.div>

          {/* Subtle Editorial Footer */}
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>ShipDesk · Private Client Workspaces</span>
            <span className="font-mono">
              {step} / {TOTAL_STEPS}
            </span>
          </div>
        </div>

        {/* RIGHT HALF: Full-Container Desktop Preview over Official FlickeringGrid */}
        <div className="hidden lg:block lg:min-h-screen">
          <LiveStudioPreview
            studioName={studioName}
            fullName={defaultFullName}
            avatarUrl={avatarUrl}
            initials={initials}
            discipline={discipline}
            clientVolume={clientVolume}
            replacedTools={replacedTools}
            accent={accent}
            clientName={clientName}
            projectName={projectName}
            step={step}
          />
        </div>
      </div>
    </div>
  );
}
