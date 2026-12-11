"use client";

import * as React from "react";
import { Lottie } from "lottie-react";
import { motion } from "motion/react";
import { useTheme } from "next-themes";
import { Check, Loader2 } from "lucide-react";
import { STUDIO_LOADER_LOTTIE } from "./studio-loader-lottie";
import { FlickeringGrid } from "@/components/ui/flickering-grid";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { BrandLogo } from "@/components/marketing/brand-logo";
import { resolveAccent, type AccentColor } from "@/lib/accent";
import { cn } from "@/lib/utils";

export function StudioLaunchLoader({
  studioName,
  replacedTools,
  accentColor,
  projectName,
  clientName,
  avatarUrl,
  initials,
}: {
  studioName: string;
  replacedTools: string[];
  accentColor: AccentColor;
  projectName: string;
  clientName: string;
  avatarUrl: string | null;
  initials: string;
}) {
  const { resolvedTheme } = useTheme();
  const palette = resolveAccent(accentColor);

  const steps = React.useMemo(() => {
    const toolsLine =
      replacedTools.length > 0
        ? `Consolidating ${replacedTools.slice(0, 3).join(", ")}`
        : "Consolidating messages, tasks & private files";

    const projectLine = projectName
      ? `Creating "${projectName}"${clientName ? ` for ${clientName}` : ""}`
      : "Preparing your freelancer dashboard";

    return [
      "Starting for free · Initializing workspace",
      toolsLine,
      `Applying ${palette.label} accent & Row-Level Security`,
      projectLine,
    ];
  }, [replacedTools, palette.label, projectName, clientName]);

  const [completedCount, setCompletedCount] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCompletedCount((prev) => (prev < steps.length ? prev + 1 : prev));
    }, 700);
    return () => clearInterval(interval);
  }, [steps.length]);

  const progress = Math.round((completedCount / steps.length) * 100);
  const allDone = completedCount >= steps.length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-background px-6 py-7 sm:px-12"
    >
      {/* Subtle full-bleed FlickeringGrid backdrop */}
      <FlickeringGrid
        className="pointer-events-none absolute inset-0 z-0 size-full [mask-image:radial-gradient(560px_circle_at_center,white,transparent)]"
        squareSize={4}
        gridGap={6}
        color="#3b82f6"
        maxOpacity={resolvedTheme === "light" ? 0.14 : 0.22}
        flickerChance={0.1}
      />

      {/* Clean Top Bar */}
      <header className="relative z-10 flex items-center justify-between">
        <BrandLogo />
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 py-1 pr-3 pl-1.5 text-xs text-muted-foreground">
          <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border border-border bg-background text-[10px] font-semibold text-foreground">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={studioName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </span>
          <span className="font-medium text-foreground">Starting for free</span>
        </div>
      </header>

      {/* Calm, Uncluttered Editorial Center Stage (no cramped blur box) */}
      <main className="relative z-10 mx-auto my-auto flex w-full max-w-sm flex-col items-center">
        {/* Clean Lottie Orbital Ring around your MYStudio Logo */}
        <div className="relative flex h-28 w-28 items-center justify-center">
          <Lottie
            src={STUDIO_LOADER_LOTTIE}
            autoplay
            loop={!allDone}
            className="h-28 w-28"
          />
          <div className="absolute flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#09090b] shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mystudio-logo.jpg"
              alt="MYStudio"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Restrained Editorial Title */}
        <h1 className="mt-5 text-center text-xl font-semibold tracking-[-0.025em] text-foreground sm:text-2xl">
          {allDone ? `${studioName} is ready` : `Setting up ${studioName}`}
        </h1>
        <p className="mt-1.5 text-center text-xs text-muted-foreground">
          Configuring your private workspace based on your preferences
        </p>

        {/* Organized Vertical Provisioning Checklist */}
        <div className="mt-8 w-full space-y-3 border-t border-border/80 pt-6">
          {steps.map((label, idx) => {
            const isDone = idx < completedCount;
            const isActive = idx === completedCount;
            return (
              <motion.div
                key={label}
                initial={{ opacity: 0.35, x: -4 }}
                animate={{
                  opacity: isDone || isActive ? 1 : 0.4,
                  x: 0,
                }}
                transition={{ duration: 0.25 }}
                className="flex items-center gap-3 text-xs"
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                    isDone
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-500"
                      : isActive
                        ? cn(palette.border, palette.soft, palette.text)
                        : "border-border bg-surface text-muted-foreground"
                  )}
                >
                  {isDone ? (
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  ) : isActive ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <span className="h-1 w-1 rounded-full bg-current" />
                  )}
                </span>
                <span
                  className={cn(
                    "truncate transition-colors",
                    isDone
                      ? "text-foreground"
                      : isActive
                        ? "font-medium text-foreground"
                        : "text-muted-foreground"
                  )}
                >
                  {label}
                </span>
              </motion.div>
            );
          })}
        </div>

        {/* Hairline Progress Track */}
        <div className="mt-7 w-full">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-muted">
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{ type: "spring", stiffness: 200, damping: 28 }}
              className={cn("h-full", palette.dot)}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-muted-foreground">
            <span>MYStudio Free Tier</span>
            <NumberTicker value={progress} suffix="%" />
          </div>
        </div>
      </main>

      {/* Subtle Footer Spacer */}
      <footer className="relative z-10 text-center font-mono text-[11px] text-muted-foreground">
        Row-Level Security · Private Storage
      </footer>
    </motion.div>
  );
}
