"use client";

import * as React from "react";
import { motion, useInView } from "motion/react";
import {
  MessageSquare,
  FolderLock,
  CheckSquare,
  Mail,
  FileText,
  Calendar,
  Link2,
} from "lucide-react";
import { BrandLogo } from "./brand-logo";

/* -------------------------------------------------------------------------- */
/* Card 1: Real-time Streaming Chat (types out character-by-character)        */
/* -------------------------------------------------------------------------- */
const REPLY_TEXT =
  "Uploaded the updated hero layouts to Files and marked the typography review task ready for your sign-off.";

function StreamingChatVisual() {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const isInView = useInView(ref, { once: false, amount: 0.4 });
  const [charCount, setCharCount] = React.useState(0);

  React.useEffect(() => {
    if (!isInView) return;

    let i = 0;
    let timeoutId: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (i <= REPLY_TEXT.length) {
        setCharCount(i);
        i += 1;
        timeoutId = setTimeout(tick, 28);
      } else {
        // Pause at end, then loop cleanly
        timeoutId = setTimeout(() => {
          i = 0;
          setCharCount(0);
          tick();
        }, 3200);
      }
    };

    timeoutId = setTimeout(tick, 450);
    return () => clearTimeout(timeoutId);
  }, [isInView]);

  const visibleText = isInView ? REPLY_TEXT.slice(0, charCount) : "";

  return (
    <div
      ref={ref}
      className="relative flex h-68 flex-col justify-center overflow-hidden px-5 py-6 sm:px-8"
    >
      <div className="mx-auto w-full max-w-[360px] space-y-4">
        {/* Right-aligned royal-blue client bubble + bottom-right avatar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="flex items-end justify-end gap-2.5"
        >
          <div className="max-w-[80%] rounded-2xl bg-blue-600 px-4 py-3 text-[12.5px] leading-relaxed text-white shadow-[0_6px_20px_-6px_rgba(37,99,235,0.45)]">
            Hey! Just checked the latest draft — can you share the updated hero
            assets before Friday&apos;s launch?
          </div>
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-zinc-900 text-[10px] font-semibold text-white shadow-xs dark:bg-zinc-200 dark:text-zinc-900">
            CJ
          </div>
        </motion.div>

        {/* Left-aligned white reply bubble with top-left brand icon + typewriter stream */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="flex items-start gap-2.5"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-background shadow-2xs">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400">
              <MessageSquare className="h-3 w-3" />
            </span>
          </div>
          <div className="min-h-[72px] max-w-[82%] rounded-2xl border border-border bg-card px-4 py-3 text-[12.5px] leading-relaxed text-muted-foreground shadow-[0_4px_16px_-6px_rgba(15,23,42,0.08)]">
            <span>{visibleText}</span>
            <span className="ml-0.5 inline-block h-3.5 w-[1.5px] animate-pulse bg-blue-600 align-middle" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Card 2: OrbitingCircles (3 concentric radial rings + bottom fade mask)     */
/* -------------------------------------------------------------------------- */
function OrbitingHubVisual() {
  return (
    <div className="relative flex h-68 items-center justify-center overflow-hidden">
      {/* 3 Soft Concentric Rings */}
      <div className="absolute h-32 w-32 rounded-full border border-border/70 bg-gradient-to-b from-zinc-100/70 to-transparent dark:from-zinc-800/40" />
      <div className="absolute h-52 w-52 rounded-full border border-border/60 bg-gradient-to-b from-zinc-100/50 to-transparent dark:from-zinc-800/25" />
      <div className="absolute h-72 w-72 rounded-full border border-border/45 bg-gradient-to-b from-zinc-100/35 to-transparent dark:from-zinc-800/15" />

      {/* Inner Orbit (clockwise, 18s) */}
      <div
        className="absolute h-32 w-32"
        style={{ animation: "orbit-spin 18s linear infinite" }}
      >
        <div
          className="absolute -top-4 left-1/2 -translate-x-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-blue-600 text-white shadow-md"
          style={{ animation: "orbit-counter-spin 18s linear infinite" }}
        >
          <MessageSquare className="h-4 w-4" />
        </div>
        <div
          className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-emerald-500 text-white shadow-sm"
          style={{ animation: "orbit-counter-spin 18s linear infinite" }}
        >
          <CheckSquare className="h-3.5 w-3.5" />
        </div>
      </div>

      {/* Middle Orbit (counter-clockwise, 26s) */}
      <div
        className="absolute h-52 w-52"
        style={{ animation: "orbit-counter-spin 26s linear infinite" }}
      >
        <div
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-zinc-900 text-white shadow-md dark:bg-zinc-100 dark:text-zinc-900"
          style={{ animation: "orbit-spin 26s linear infinite" }}
        >
          <FolderLock className="h-4 w-4" />
        </div>
        <div
          className="absolute bottom-6 left-2 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-indigo-500 text-white shadow-sm"
          style={{ animation: "orbit-spin 26s linear infinite" }}
        >
          <Link2 className="h-4 w-4" />
        </div>
      </div>

      {/* Outer Orbit (clockwise, 34s) */}
      <div
        className="absolute h-72 w-72"
        style={{ animation: "orbit-spin 34s linear infinite" }}
      >
        <div
          className="absolute top-6 left-10 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-amber-500 shadow-sm"
          style={{ animation: "orbit-counter-spin 34s linear infinite" }}
        >
          <FileText className="h-4 w-4" />
        </div>
        <div
          className="absolute right-1 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-zinc-900 text-white shadow-md dark:bg-zinc-800"
          style={{ animation: "orbit-counter-spin 34s linear infinite" }}
        >
          <Calendar className="h-4 w-4" />
        </div>
        <div
          className="absolute bottom-10 right-16 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-rose-500 shadow-sm"
          style={{ animation: "orbit-counter-spin 34s linear infinite" }}
        >
          <Mail className="h-3.5 w-3.5" />
        </div>
      </div>

      {/* Center Royal Blue Hub */}
      <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 shadow-[0_10px_28px_-4px_rgba(37,99,235,0.6),inset_0_1px_0_0_rgba(255,255,255,0.3)]">
        <BrandLogo showWordmark={false} />
      </div>

      {/* Bottom fade mask so lower orbits melt cleanly into the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-background via-background/70 to-transparent"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Card 3: Live Animated Area Chart + Gliding Pulsing Dot + Black Pill        */
/* -------------------------------------------------------------------------- */
const CHART_POINTS = [
  { x: 0, y: 122, value: 420 },
  { x: 64, y: 108, value: 890 },
  { x: 128, y: 118, value: 1124 },
  { x: 196, y: 84, value: 1678 },
  { x: 268, y: 92, value: 2140 },
  { x: 344, y: 60, value: 2534 },
  { x: 420, y: 26, value: 3420 },
];

const CURVE_PATH =
  "M 0 122 C 30 114, 46 108, 64 108 C 86 108, 106 118, 128 118 C 154 118, 174 84, 196 84 C 222 84, 244 92, 268 92 C 296 92, 318 70, 344 60 C 374 48, 398 34, 420 26";

function AnimatedChartVisual() {
  const [activeIdx, setActiveIdx] = React.useState(3);
  const [isHovered, setIsHovered] = React.useState(false);

  React.useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % (CHART_POINTS.length - 1) + 1);
    }, 2000);
    return () => clearInterval(interval);
  }, [isHovered]);

  const point = CHART_POINTS[activeIdx] ?? CHART_POINTS[3];
  const leftPercent = (point.x / 420) * 100;
  const topPercent = (point.y / 170) * 100;

  return (
    <div
      className="relative flex h-68 items-center justify-center overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const idx = Math.round(ratio * (CHART_POINTS.length - 1));
        setActiveIdx(Math.max(1, Math.min(CHART_POINTS.length - 2, idx)));
      }}
    >
      <div className="relative h-[170px] w-full">
        <svg
          viewBox="0 0 420 170"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="bentoChartFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.28" />
              <stop offset="85%" stopColor="#3b82f6" stopOpacity="0.02" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d={`${CURVE_PATH} L 420 170 L 0 170 Z`}
            fill="url(#bentoChartFill)"
          />
          <path
            d={CURVE_PATH}
            fill="none"
            stroke="#2563eb"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        {/* Animated Vertical Drop Line */}
        <motion.div
          animate={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
          transition={{ type: "spring", stiffness: 180, damping: 24 }}
          className="pointer-events-none absolute bottom-0 w-px -translate-x-1/2 bg-gradient-to-b from-blue-600/80 to-transparent"
        />

        {/* Pulsing Concentric Blue Marker Dot */}
        <motion.div
          animate={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
          transition={{ type: "spring", stiffness: 180, damping: 24 }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/20">
            <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-blue-500/35">
              <span className="h-2 w-2 rounded-full bg-blue-600 shadow-xs" />
            </span>
          </span>
        </motion.div>

        {/* Floating Solid Black Pill Counter */}
        <motion.div
          animate={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
          transition={{ type: "spring", stiffness: 180, damping: 24 }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-[44px]"
        >
          <div className="rounded-full bg-zinc-950 px-3 py-1 font-mono text-xs font-medium text-white shadow-md dark:bg-zinc-100 dark:text-zinc-950">
            {point.value.toLocaleString()}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Card 4: Animated Timeline / Gantt Scheduler with Black Playhead (12:00 AM) */
/* -------------------------------------------------------------------------- */
const TIMELINE_DAYS = ["Tue", "Wed", "Thu", "Fri", "Sat"];
const PLAYHEAD_STOPS = [
  { pos: 28, time: "09:30 AM" },
  { pos: 50, time: "12:00 AM" },
  { pos: 72, time: "04:15 PM" },
  { pos: 50, time: "12:00 AM" },
];

function TimelineSchedulerVisual() {
  const [stopIdx, setStopIdx] = React.useState(1);
  const [addedTask, setAddedTask] = React.useState(false);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setStopIdx((prev) => (prev + 1) % PLAYHEAD_STOPS.length);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  const current = PLAYHEAD_STOPS[stopIdx];

  return (
    <div className="relative flex h-68 flex-col overflow-hidden px-4 pt-4 pb-2 sm:px-6">
      {/* Top ruler ticks + day labels */}
      <div className="relative z-10 grid grid-cols-5 border-b border-border/60 pb-2 text-center">
        {TIMELINE_DAYS.map((day) => (
          <div key={day} className="flex flex-col items-center gap-1">
            <div className="flex w-full justify-between px-2">
              <span className="h-1.5 w-px bg-border" />
              <span className="h-1 w-px bg-border/60" />
              <span className="h-1 w-px bg-border/60" />
              <span className="h-1.5 w-px bg-border" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground">
              {day}
            </span>
          </div>
        ))}
      </div>

      {/* Vertical day grid lines + animated playhead + staggered task pills */}
      <div className="relative flex-1 pt-9">
        {/* Subtle vertical column dividers */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid grid-cols-5"
        >
          {TIMELINE_DAYS.map((d) => (
            <div key={d} className="border-r border-border/40 last:border-r-0" />
          ))}
        </div>

        {/* Animated Black Vertical Playhead + Pill Badge */}
        <motion.div
          animate={{ left: `${current.pos}%` }}
          transition={{ type: "spring", stiffness: 110, damping: 20 }}
          className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
        >
          <div className="flex flex-col items-center">
            <span className="mt-1 rounded-md bg-zinc-950 px-2 py-0.5 font-mono text-[10px] font-medium text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-950">
              {current.time}
            </span>
            <div className="h-44 w-px bg-gradient-to-b from-zinc-950 via-zinc-950/70 to-transparent dark:from-zinc-200 dark:via-zinc-200/60" />
          </div>
        </motion.div>

        {/* 3 Staggered Horizontal Task Pills */}
        <div className="relative z-10 space-y-4 px-2">
          {/* Bar 1: Solid royal blue */}
          <motion.div
            initial={{ x: -16, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="ml-[10%] flex h-8 w-[46%] items-center justify-center rounded-lg bg-blue-600 px-3 text-xs font-medium text-white shadow-[0_4px_14px_-4px_rgba(37,99,235,0.5)]"
          >
            Homepage UI
          </motion.div>

          {/* Bar 2: Soft periwinkle blue */}
          <motion.div
            initial={{ x: 16, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="ml-[26%] flex h-8 w-[48%] items-center justify-center rounded-lg bg-blue-300/85 px-3 text-xs font-medium text-white shadow-2xs dark:bg-blue-400/75"
          >
            Client Review
          </motion.div>

          {/* Bar 3: Interactive Dashed Royal-Blue Add Task Pill */}
          <motion.button
            type="button"
            onClick={() => setAddedTask((prev) => !prev)}
            initial={{ y: 10, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.2 }}
            className="ml-[40%] flex h-8 w-[46%] items-center justify-center rounded-lg border border-dashed border-blue-500 bg-blue-500/12 px-3 text-xs font-medium text-blue-600 transition hover:bg-blue-500/20 dark:text-blue-400 cursor-pointer"
          >
            {addedTask ? "✓ Final Assets Added" : "Add Task"}
          </motion.button>
        </div>
      </div>

      {/* Bottom fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-10 bg-gradient-to-t from-background to-transparent"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main 2x2 Bento Section (with 45-degree diagonal hatched side gutters)      */
/* -------------------------------------------------------------------------- */
export function BentoSection() {
  return (
    <section id="bento" className="border-b border-border">
      <div className="flex">
        <div
          aria-hidden="true"
          className="hatch-pattern hidden w-7 shrink-0 border-r border-border sm:block md:w-9"
        />

        <div className="min-w-0 flex-1">
          {/* Section Header */}
          <div className="border-b border-border px-4 py-14 text-center sm:px-8">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              Empower Your Client Workflow
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground sm:text-base">
              Everything you and your client need for real-time collaboration,
              organized tasks, and private project files in one calm workspace.
            </p>
          </div>

          {/* 2x2 Architectural Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Cell 1 */}
            <div className="flex flex-col justify-between border-b border-border md:border-r">
              <StreamingChatVisual />
              <div className="px-6 pb-7 sm:px-8">
                <h3 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                  Real-time Client Collaboration
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Project-specific conversations keep feedback contextual and
                  searchable — never buried in WhatsApp or email threads.
                </p>
              </div>
            </div>

            {/* Cell 2 */}
            <div className="flex flex-col justify-between border-b border-border">
              <OrbitingHubVisual />
              <div className="px-6 pb-7 sm:px-8">
                <h3 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                  One Unified Workspace
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Bring chat, shared tasks, approvals, and private files into
                  one calm place that clients can open with a single link.
                </p>
              </div>
            </div>

            {/* Cell 3 */}
            <div className="flex flex-col justify-between border-b border-border md:border-r md:border-b-0">
              <AnimatedChartVisual />
              <div className="px-6 pb-7 sm:px-8">
                <h3 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                  Instant Progress Visibility
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Monitor active projects, completed deliverables, and upcoming
                  deadlines at a glance from your central dashboard.
                </p>
              </div>
            </div>

            {/* Cell 4 */}
            <div className="flex flex-col justify-between">
              <TimelineSchedulerVisual />
              <div className="px-6 pb-7 sm:px-8">
                <h3 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                  Shared Task Scheduling
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Assign tasks to yourself or your client with priorities and
                  due dates so every milestone stays on track.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="hatch-pattern hidden w-7 shrink-0 border-l border-border sm:block md:w-9"
        />
      </div>
    </section>
  );
}
