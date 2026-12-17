"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "next-themes";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  MessageSquare,
  CheckCircle2,
  FolderLock,
  Link2,
  Lock,
  Settings,
  Plus,
  FileText,
  Copy,
  Check,
  ShieldCheck,
} from "lucide-react";
import { resolveAccent, type AccentColor } from "@/lib/accent";
import { ToolBrandIcon, REPLACED_TOOLS } from "./tool-icons";
import { getCraftPreset } from "./preview-presets";
import { BrandLogo } from "@/components/marketing/brand-logo";
import { FlickeringGrid } from "@/components/ui/flickering-grid";
import { BorderBeam } from "@/components/ui/border-beam";
import { OrbitingCircles } from "@/components/ui/orbiting-circles";
import { AnimatedList } from "@/components/ui/animated-list";
import { MagicCard } from "@/components/ui/magic-card";
import { cn } from "@/lib/utils";

const ACCENT_HEX: Record<AccentColor, { primary: string; secondary: string }> = {
  blue: { primary: "#3b82f6", secondary: "#93c5fd" },
  charcoal: { primary: "#a1a1aa", secondary: "#ffffff" },
  emerald: { primary: "#10b981", secondary: "#6ee7b7" },
  indigo: { primary: "#6366f1", secondary: "#a5b4fc" },
};

export function LiveStudioPreview({
  studioName,
  fullName,
  avatarUrl,
  initials,
  discipline,
  clientVolume,
  replacedTools,
  accent,
  clientName,
  projectName,
  step,
}: {
  studioName: string;
  fullName: string;
  avatarUrl: string | null;
  initials: string;
  discipline: string;
  clientVolume: string;
  replacedTools: string[];
  accent: AccentColor;
  clientName: string;
  projectName: string;
  step: 1 | 2 | 3 | 4 | 5 | 6;
}) {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";
  const palette = resolveAccent(accent);
  const hex = ACCENT_HEX[accent];

  const preset = getCraftPreset(discipline);
  const displayStudio = studioName.trim() || "Your Studio";
  const displayProject =
    projectName.trim() || preset.projects[0]?.name || "Northstar Redesign";
  const displayClient =
    clientName.trim() || preset.projects[0]?.client || "Clara Jensen";

  const selectedList =
    replacedTools.length > 0
      ? replacedTools
      : REPLACED_TOOLS.map((t) => t.id);

  const outerTools = selectedList.slice(0, 4);
  const innerTools =
    selectedList.length > 4
      ? selectedList.slice(4)
      : ["Messages", "Tasks", "Files"];

  const visibleProjects =
    clientVolume === "1-2"
      ? preset.projects.slice(0, 2)
      : preset.projects;

  const magicGradientColor = isLight ? "#f4f4f5" : "#18181b";

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden border-l border-border bg-background pt-10 pl-8 xl:pt-14 xl:pl-12">
      {/* Official Magic UI FlickeringGrid Background */}
      <FlickeringGrid
        className="pointer-events-none absolute inset-0 z-0 size-full [mask-image:radial-gradient(680px_circle_at_center,white,transparent)]"
        squareSize={4}
        gridGap={6}
        color={hex.primary}
        maxOpacity={isLight ? 0.22 : 0.34}
        flickerChance={0.14}
      />

      {/* Ambient Accent Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 z-0 h-[440px] w-[440px] rounded-full opacity-65 blur-[130px]"
        style={{ background: palette.glow }}
      />

      {/* Full-Scale Desktop Workspace Window Filling Right Container with Edged Shadows */}
      <div className="relative z-10 flex flex-1 overflow-hidden rounded-tl-2xl border-t border-l border-border/90 bg-card shadow-[-24px_-12px_80px_-15px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.06)] dark:shadow-[-28px_-14px_95px_-12px_rgba(0,0,0,0.92),0_0_0_1px_rgba(255,255,255,0.08)]">
        {/* Official Magic UI BorderBeam */}
        <BorderBeam
          size={220}
          duration={9}
          colorFrom={hex.primary}
          colorTo={hex.secondary}
        />

        {/* Fixed wide desktop inner canvas (880px) so content is spacious & rich */}
        <div className="flex w-[880px] shrink-0 flex-col bg-background">
          {/* Desktop App Titlebar */}
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-surface/80 px-5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              <span className="h-3 w-3 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              <span className="h-3 w-3 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-1 font-mono text-xs text-muted-foreground">
              <Lock className={cn("h-3 w-3", palette.text)} />
              shipdesk.space/
              {step === 6
                ? `projects/${displayProject.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
                : step === 3
                  ? "clients"
                  : "dashboard"}
            </div>
            <div className="w-16" />
          </div>

          <AnimatePresence mode="wait">
            {step === 4 ? (
              /* STEP 4: Official Magic UI OrbitingCircles + MagicCard 3-Pillar Consolidation */
              <motion.div
                key="scene-orbit"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="relative flex flex-1 flex-col items-start justify-between overflow-hidden bg-background px-10 py-10"
              >
                <div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold",
                      palette.soft,
                      palette.text
                    )}
                  >
                    STACK CONSOLIDATION
                  </span>
                  <h3 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
                    {replacedTools.length > 0
                      ? `${replacedTools.length} scattered apps → 1 calm workspace`
                      : "Pick the apps you juggle on the left"}
                  </h3>
                </div>

                {/* Official OrbitingCircles Stage */}
                <div className="relative my-2 flex h-[400px] w-[500px] items-center justify-center">
                  {/* Center ShipDesk Hub */}
                  <div className="relative z-10 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#09090b] shadow-2xl">
                    <BrandLogo
                      showWordmark={false}
                      iconClassName="h-16 w-16 rounded-2xl border-0"
                    />
                  </div>

                  {/* Outer Orbit: Selected Real Brand App Icons */}
                  <OrbitingCircles iconSize={52} radius={165} duration={24}>
                    {outerTools.map((toolId) => (
                      <div
                        key={toolId}
                        title={toolId}
                        className="flex h-13 w-13 items-center justify-center rounded-2xl border border-border bg-card shadow-lg"
                      >
                        <ToolBrandIcon id={toolId} className="h-7 w-7" />
                      </div>
                    ))}
                  </OrbitingCircles>

                  {/* Inner Reverse Orbit */}
                  <OrbitingCircles
                    iconSize={44}
                    radius={92}
                    reverse
                    speed={1.3}
                  >
                    {innerTools.map((item) =>
                      REPLACED_TOOLS.some((t) => t.id === item) ? (
                        <div
                          key={item}
                          title={item}
                          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-card shadow-md"
                        >
                          <ToolBrandIcon id={item} className="h-6 w-6" />
                        </div>
                      ) : (
                        <div
                          key={item}
                          title={item}
                          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-card shadow-md"
                        >
                          {item === "Messages" && (
                            <MessageSquare
                              className={cn("h-5 w-5", palette.text)}
                            />
                          )}
                          {item === "Tasks" && (
                            <CheckCircle2
                              className={cn("h-5 w-5", palette.text)}
                            />
                          )}
                          {item === "Files" && (
                            <FolderLock
                              className={cn("h-5 w-5", palette.text)}
                            />
                          )}
                        </div>
                      )
                    )}
                  </OrbitingCircles>
                </div>

                {/* Official MagicCard 3 Unified Pillars */}
                <div className="grid w-[520px] grid-cols-3 gap-3">
                  {[
                    {
                      icon: MessageSquare,
                      label: "Messages",
                      sub: "Realtime threads",
                    },
                    {
                      icon: CheckCircle2,
                      label: "Tasks",
                      sub: "Shared milestones",
                    },
                    {
                      icon: FolderLock,
                      label: "Files",
                      sub: "Private buckets",
                    },
                  ].map((p) => (
                    <MagicCard
                      key={p.label}
                      gradientColor={magicGradientColor}
                      gradientFrom={hex.primary}
                      gradientTo={hex.secondary}
                      className="rounded-xl p-3.5"
                    >
                      <p.icon className={cn("h-4 w-4", palette.text)} />
                      <div className="mt-2 text-xs font-semibold text-foreground">
                        {p.label}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {p.sub}
                      </div>
                    </MagicCard>
                  ))}
                </div>
              </motion.div>
            ) : (
              /* STEPS 1, 2, 3, 5, 6: Living Desktop Workspace Shell */
              <motion.div
                key={`scene-shell-${step}-${discipline}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex flex-1"
              >
                {/* Populated Real Desktop Sidebar (232px) */}
                <div className="flex w-[232px] shrink-0 flex-col justify-between border-r border-border bg-surface/50 p-4">
                  <div>
                    {/* Studio Brand */}
                    <div className="flex items-center gap-2.5 px-1">
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold shadow-xs",
                          palette.bg
                        )}
                      >
                        {displayStudio.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold tracking-tight text-foreground">
                          {displayStudio}
                        </div>
                        <div className="truncate text-[10.5px] text-muted-foreground">
                          {discipline}
                        </div>
                      </div>
                    </div>

                    {/* Nav Links */}
                    <div className="mt-5 space-y-1">
                      {[
                        {
                          label: "Dashboard",
                          icon: LayoutDashboard,
                          active: step === 1 || step === 2,
                        },
                        { label: "Clients", icon: Users, active: step === 3 },
                        {
                          label: "Projects",
                          icon: FolderKanban,
                          active: step === 5 || step === 6,
                        },
                        { label: "Settings", icon: Settings, active: false },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className={cn(
                            "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium",
                            item.active
                              ? "border border-border bg-background text-foreground shadow-2xs"
                              : "text-muted-foreground"
                          )}
                        >
                          <item.icon
                            className={cn(
                              "h-3.5 w-3.5",
                              item.active ? palette.text : ""
                            )}
                          />
                          <span>{item.label}</span>
                        </div>
                      ))}
                    </div>

                    {/* Active Projects Quick List in Sidebar */}
                    <div className="mt-6 border-t border-border/80 pt-4">
                      <div className="px-2 text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">
                        Active Projects
                      </div>
                      <div className="mt-2 space-y-1">
                        {visibleProjects.map((proj, idx) => (
                          <div
                            key={proj.name}
                            className="flex items-center justify-between rounded-lg px-2 py-1.5 text-[11.5px] text-muted-foreground"
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span
                                className={cn(
                                  "h-1.5 w-1.5 shrink-0 rounded-full",
                                  idx === 0
                                    ? palette.dot
                                    : idx === 1
                                      ? "bg-emerald-500"
                                      : "bg-amber-500"
                                )}
                              />
                              <span className="truncate text-foreground/90">
                                {idx === 0 && step === 6
                                  ? displayProject
                                  : proj.name}
                              </span>
                            </span>
                            {proj.unread > 0 && (
                              <span
                                className={cn(
                                  "ml-1.5 rounded-full px-1.5 py-0.2 font-mono text-[9.5px] font-semibold",
                                  palette.soft,
                                  palette.text
                                )}
                              >
                                {proj.unread}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Sidebar Footer User Profile */}
                  <div className="flex items-center gap-2.5 border-t border-border pt-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background text-[10px] font-semibold">
                      {avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatarUrl}
                          alt={fullName}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        initials
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-foreground">
                        {fullName || "Studio Owner"}
                      </div>
                      <div className="text-[10.5px] text-muted-foreground">
                        Owner · Free MVP
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main Workspace Canvas — Tailored Per Step */}
                <div className="flex-1 p-7">
                  {/* STEP 3: Client Roster + Official Magic UI AnimatedList Live Feed */}
                  {step === 3 && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-border pb-4">
                        <div>
                          <h3 className="text-lg font-semibold tracking-tight text-foreground">
                            Client Roster ({clientVolume})
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            Live client presence &amp; activity across{" "}
                            {displayStudio}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium",
                            palette.bg
                          )}
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Client
                        </span>
                      </div>

                      {/* Client Cards with MagicCard spotlight */}
                      <div className="grid grid-cols-2 gap-3">
                        {visibleProjects.slice(0, 2).map((proj) => (
                          <MagicCard
                            key={proj.client}
                            gradientColor={magicGradientColor}
                            gradientFrom={hex.primary}
                            gradientTo={hex.secondary}
                            className="rounded-xl p-4"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-xs font-semibold text-foreground">
                                  {proj.clientInitials}
                                </span>
                                <div>
                                  <div className="text-xs font-semibold text-foreground">
                                    {proj.client}
                                  </div>
                                  <div className="text-[11px] text-muted-foreground">
                                    {proj.name}
                                  </div>
                                </div>
                              </div>
                              <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-500">
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                                Online
                              </span>
                            </div>
                          </MagicCard>
                        ))}
                      </div>

                      {/* Official Magic UI AnimatedList Cascading Client Notifications */}
                      <div>
                        <div className="mb-3 flex items-center justify-between text-xs font-medium text-muted-foreground">
                          <span>Live Client Feed</span>
                          <span className="font-mono text-[10.5px]">
                            Realtime
                          </span>
                        </div>
                        <div className="h-[260px] overflow-hidden">
                          <AnimatedList delay={1400} className="gap-2.5">
                            {preset.notifications.map((n) => (
                              <div
                                key={n.id}
                                className="flex items-center justify-between rounded-xl border border-border bg-surface/70 px-4 py-3 shadow-2xs"
                              >
                                <div className="flex items-center gap-3">
                                  <span
                                    className={cn(
                                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                                      palette.soft,
                                      palette.text
                                    )}
                                  >
                                    {n.initials}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-xs font-medium text-foreground">
                                      {n.actor}{" "}
                                      <span className="font-normal text-muted-foreground">
                                        {n.action}
                                      </span>
                                    </div>
                                    <div className="text-[10.5px] text-muted-foreground">
                                      {n.time}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </AnimatedList>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 5: Live Split Project Workspace (Messages + Tasks + Files) */}
                  {step === 5 && (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between border-b border-border pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold tracking-tight text-foreground">
                              {preset.projects[0]?.name}
                            </h3>
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-[10.5px] font-medium",
                                palette.soft,
                                palette.text
                              )}
                            >
                              Active
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {displayStudio} · Live theme &amp; {palette.label}{" "}
                            accent preview
                          </p>
                        </div>
                      </div>

                      {/* Live Client Chat Thread */}
                      <div className="rounded-2xl border border-border bg-surface/50 p-4 space-y-3">
                        <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5 text-foreground">
                            <MessageSquare
                              className={cn("h-3.5 w-3.5", palette.text)}
                            />
                            Project Messages
                          </span>
                          <span className="text-emerald-500">● Live</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-background text-[10px] font-semibold">
                            {preset.clientMessage.initials}
                          </span>
                          <div className="rounded-2xl rounded-tl-sm border border-border bg-background px-3.5 py-2.5 text-xs leading-relaxed text-foreground">
                            {preset.clientMessage.body}
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <div
                            className={cn(
                              "max-w-[80%] rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-xs leading-relaxed shadow-sm",
                              palette.bg
                            )}
                          >
                            {preset.clientMessage.reply}
                          </div>
                        </div>
                      </div>

                      {/* Shared Tasks + Private Files Split */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-border bg-surface/40 p-4 space-y-2.5">
                          <div className="text-xs font-semibold text-foreground">
                            Shared Tasks
                          </div>
                          {preset.tasks.map((t) => (
                            <div
                              key={t.title}
                              className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-background px-2.5 py-2 text-[11px]"
                            >
                              <span
                                className={cn(
                                  "truncate",
                                  t.done
                                    ? "text-muted-foreground line-through"
                                    : "font-medium text-foreground"
                                )}
                              >
                                {t.title}
                              </span>
                              <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[9.5px] font-medium text-muted-foreground">
                                {t.assignee}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="rounded-xl border border-border bg-surface/40 p-4 space-y-2.5">
                          <div className="text-xs font-semibold text-foreground">
                            Private Files
                          </div>
                          {preset.files.map((f) => (
                            <div
                              key={f.name}
                              className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-background px-2.5 py-2 text-[11px]"
                            >
                              <span className="flex min-w-0 items-center gap-1.5 truncate font-medium text-foreground">
                                <FileText
                                  className={cn(
                                    "h-3.5 w-3.5 shrink-0",
                                    palette.text
                                  )}
                                />
                                <span className="truncate">{f.name}</span>
                              </span>
                              <span className="shrink-0 font-mono text-[9.5px] text-muted-foreground">
                                {f.size}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 6: Ready-to-Share Client Portal & Private Invite Link */}
                  {step === 6 && (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between border-b border-border pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold tracking-tight text-foreground">
                              {displayProject}
                            </h3>
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-[10.5px] font-medium",
                                palette.soft,
                                palette.text
                              )}
                            >
                              Ready to Invite
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Client: {displayClient} · Scoped strictly to this
                            project
                          </p>
                        </div>
                      </div>

                      {/* Private Invite Link Spotlight Card */}
                      <MagicCard
                        gradientColor={magicGradientColor}
                        gradientFrom={hex.primary}
                        gradientTo={hex.secondary}
                        className="rounded-2xl p-5"
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                          <ShieldCheck className={cn("h-4 w-4", palette.text)} />
                          Private Client Invitation Link
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Share this single-use link with {displayClient}. They
                          verify their email and land right inside{" "}
                          {displayProject}.
                        </p>
                        <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
                          <Link2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                          <span className="truncate font-mono text-[11px] text-muted-foreground">
                            https://shipdesk.space/invite/9f4a2c8e...
                          </span>
                          <span
                            className={cn(
                              "ml-auto inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium",
                              palette.bg
                            )}
                          >
                            <Copy className="h-3 w-3" /> Copy
                          </span>
                        </div>
                      </MagicCard>

                      {/* Starter Tasks & Deliverables Ready Inside */}
                      <div className="rounded-2xl border border-border bg-surface/50 p-4 space-y-2.5">
                        <div className="text-xs font-semibold text-foreground">
                          Starter Workspace Structure
                        </div>
                        {preset.tasks.map((t) => (
                          <div
                            key={t.title}
                            className="flex items-center justify-between rounded-xl border border-border/70 bg-background px-3.5 py-2.5 text-xs"
                          >
                            <span className="flex items-center gap-2 font-medium text-foreground">
                              <span
                                className={cn(
                                  "flex h-4 w-4 items-center justify-center rounded-full",
                                  t.done
                                    ? palette.bg
                                    : "border border-border"
                                )}
                              >
                                {t.done && <Check className="h-2.5 w-2.5" />}
                              </span>
                              {t.title}
                            </span>
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                              {t.assignee}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STEPS 1 & 2: Rich Populated Craft-Adaptive Studio Overview */}
                  {(step === 1 || step === 2) && (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between border-b border-border pb-4">
                        <div>
                          <h3 className="text-lg font-semibold tracking-tight text-foreground">
                            {displayStudio}
                          </h3>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {discipline} · {visibleProjects.length} active
                            client workspaces
                          </p>
                        </div>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium shadow-xs",
                            palette.bg
                          )}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          New Project
                        </span>
                      </div>

                      {/* Populated Active Project Cards with Progress Bars */}
                      <div className="grid grid-cols-2 gap-3">
                        {preset.projects.slice(0, 2).map((proj) => (
                          <MagicCard
                            key={proj.name}
                            gradientColor={magicGradientColor}
                            gradientFrom={hex.primary}
                            gradientTo={hex.secondary}
                            className="rounded-xl p-4"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-foreground">
                                {proj.name}
                              </span>
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-[10px] font-medium",
                                  palette.soft,
                                  palette.text
                                )}
                              >
                                {proj.status}
                              </span>
                            </div>
                            <div className="mt-1 text-[11px] text-muted-foreground">
                              {proj.client} · Due {proj.due}
                            </div>

                            <div className="mt-3.5">
                              <div className="flex items-center justify-between text-[10.5px] text-muted-foreground">
                                <span>Progress</span>
                                <span className="font-mono font-semibold text-foreground">
                                  {proj.progress}%
                                </span>
                              </div>
                              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${proj.progress}%` }}
                                  transition={{ duration: 0.6, ease: "easeOut" }}
                                  className={cn(
                                    "h-full rounded-full",
                                    palette.dot
                                  )}
                                />
                              </div>
                            </div>
                          </MagicCard>
                        ))}
                      </div>

                      {/* Live Client Message Card (Instant Craft Proof) */}
                      <div className="rounded-2xl border border-border bg-surface/50 p-4">
                        <div className="mb-3 flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-foreground">
                            Latest Client Message · {preset.projects[0]?.name}
                          </span>
                          <span className="text-emerald-500">● Live</span>
                        </div>
                        <div className="flex items-start gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-[11px] font-semibold text-foreground">
                            {preset.clientMessage.initials}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                              <span className="font-medium text-foreground">
                                {preset.clientMessage.sender}
                              </span>
                              <span>{preset.clientMessage.time}</span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                              {preset.clientMessage.body}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Deliverable Files Row */}
                      <div className="space-y-2">
                        <div className="text-xs font-medium text-muted-foreground">
                          Recent Private Deliverables
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          {preset.files.slice(0, 2).map((f) => (
                            <div
                              key={f.name}
                              className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs"
                            >
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className={cn(
                                    "rounded-md px-1.5 py-0.5 font-mono text-[9.5px] font-semibold",
                                    palette.soft,
                                    palette.text
                                  )}
                                >
                                  {f.ext}
                                </span>
                                <span className="truncate font-medium text-foreground">
                                  {f.name}
                                </span>
                              </div>
                              <span className="ml-2 shrink-0 font-mono text-[10px] text-muted-foreground">
                                {f.size}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Soft right-edge gradient vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-24 bg-gradient-to-l from-background via-background/40 to-transparent"
        />
      </div>
    </div>
  );
}
