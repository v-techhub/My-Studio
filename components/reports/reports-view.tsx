"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { ResponsivePie } from "@nivo/pie";
import { ResponsiveLine } from "@nivo/line";
import { ResponsiveRadar } from "@nivo/radar";
import {
  Activity,
  CalendarCheck2,
  CheckCircle2,
  Download,
  Layers,
} from "lucide-react";
import type { StudioReportsData } from "@/lib/dal/reports";
import { cn } from "@/lib/utils";

type RangeDays = 7 | 14 | 30;
type DistributionMode = "phase" | "project";

const ARC_PALETTE = [
  "#8b5cf6", // violet
  "#3b82f6", // blue
  "#0ea5e9", // sky
  "#ef4444", // red
  "#84cc16", // lime
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ec4899", // pink
  "#06b6d4", // cyan
];

function addDaysUtc(iso: string, delta: number): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + delta));
  return dt.toISOString().slice(0, 10);
}

function formatShortDay(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

function csvEscape(val: string | number | null | undefined): string {
  const str = String(val ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ReportsView({ data }: { data: StudioReportsData }) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const [rangeDays, setRangeDays] = React.useState<RangeDays>(14);
  const [distMode, setDistMode] = React.useState<DistributionMode>("phase");

  const startIso = React.useMemo(
    () => addDaysUtc(data.todayIso, -(rangeDays - 1)),
    [data.todayIso, rangeDays]
  );

  // Filter period activity
  const periodTasks = React.useMemo(
    () =>
      data.tasks.filter(
        (t) =>
          t.created_at.slice(0, 10) >= startIso ||
          t.updated_at.slice(0, 10) >= startIso
      ),
    [data.tasks, startIso]
  );

  const periodMessages = React.useMemo(
    () => data.messages.filter((m) => m.created_at.slice(0, 10) >= startIso),
    [data.messages, startIso]
  );

  const periodFiles = React.useMemo(
    () => data.files.filter((f) => f.created_at.slice(0, 10) >= startIso),
    [data.files, startIso]
  );

  // KPI calculations (live across all workspace tasks & selected window)
  const totalTasks = data.tasks.length;
  const doneTasks = data.tasks.filter((t) => t.status === "done");
  const inReviewCount = data.tasks.filter((t) => t.status === "in_review").length;
  const inProgressCount = data.tasks.filter(
    (t) => t.status === "in_progress"
  ).length;
  const todoCount = data.tasks.filter((t) => t.status === "todo").length;

  const overdueCount = data.tasks.filter(
    (t) =>
      t.status !== "done" &&
      Boolean(t.due_date) &&
      (t.due_date as string) < data.todayIso
  ).length;

  const completionRate =
    totalTasks > 0 ? Math.round((doneTasks.length / totalTasks) * 100) : 0;

  const scheduledDone = doneTasks.filter((t) => Boolean(t.due_date));
  const onTimeDone = scheduledDone.filter(
    (t) => t.updated_at.slice(0, 10) <= (t.due_date as string)
  );
  const onTimeRate =
    scheduledDone.length > 0
      ? Math.round((onTimeDone.length / scheduledDone.length) * 100)
      : totalTasks > 0
        ? Math.round(((totalTasks - overdueCount) / totalTasks) * 100)
        : 100;

  const studioActivityCount = periodMessages.length + periodFiles.length;

  // Nivo theme synchronized to ShipDesk dark & light tokens
  const nivoTheme = React.useMemo(
    () => ({
      text: {
        fontSize: 11,
        fill: isDark ? "#a1a1aa" : "#71717a",
        fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
      },
      axis: {
        domain: {
          line: {
            stroke: isDark ? "rgba(255,255,255,0.08)" : "#e4e4e7",
            strokeWidth: 1,
          },
        },
        ticks: {
          line: { stroke: "transparent", strokeWidth: 0 },
          text: {
            fontSize: 10.5,
            fill: isDark ? "#71717a" : "#71717a",
          },
        },
      },
      grid: {
        line: {
          stroke: isDark ? "rgba(255,255,255,0.06)" : "#f4f4f5",
          strokeWidth: 1,
        },
      },
      dots: {
        text: { fill: isDark ? "#fafafa" : "#09090b" },
      },
      tooltip: {
        container: {
          background: isDark ? "#111113" : "#ffffff",
          color: isDark ? "#fafafa" : "#09090b",
          fontSize: 12,
          borderRadius: 10,
          border: isDark ? "1px solid #27272a" : "1px solid #e4e4e7",
          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.25)",
          padding: "8px 12px",
        },
      },
    }),
    [isDark]
  );

  // 1. Semi-circle Arc Distribution Data (@nivo/pie)
  const arcData = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const task of data.tasks) {
      const label =
        distMode === "phase"
          ? task.phase?.trim() || "General"
          : task.projectName || "Project";
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }

    const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    return sorted.map(([label, value], idx) => ({
      id: label,
      label,
      value,
      pct: totalTasks > 0 ? Math.round((value / totalTasks) * 100) : 0,
      color: ARC_PALETTE[idx % ARC_PALETTE.length],
    }));
  }, [data.tasks, distMode, totalTasks]);

  // 2. Stepped Daily Trend Data (@nivo/line)
  const trendSeries = React.useMemo(() => {
    const days: string[] = [];
    for (let i = rangeDays - 1; i >= 0; i -= 1) {
      days.push(addDaysUtc(data.todayIso, -i));
    }

    const createdByDay = new Map<string, number>();
    const completedByDay = new Map<string, number>();

    for (const task of data.tasks) {
      const cDay = task.created_at.slice(0, 10);
      if (cDay >= startIso) {
        createdByDay.set(cDay, (createdByDay.get(cDay) ?? 0) + 1);
      }
      if (task.status === "done") {
        const dDay = task.updated_at.slice(0, 10);
        if (dDay >= startIso) {
          completedByDay.set(dDay, (completedByDay.get(dDay) ?? 0) + 1);
        }
      }
    }

    return [
      {
        id: "Created",
        color: "#0ea5e9",
        data: days.map((iso) => ({
          x: formatShortDay(iso),
          y: createdByDay.get(iso) ?? 0,
        })),
      },
      {
        id: "Completed",
        color: "#10b981",
        data: days.map((iso) => ({
          x: formatShortDay(iso),
          y: completedByDay.get(iso) ?? 0,
        })),
      },
    ];
  }, [data.tasks, data.todayIso, rangeDays, startIso]);

  const xTickValues = React.useMemo(() => {
    const pts = trendSeries[0]?.data ?? [];
    if (pts.length <= 7) return pts.map((p) => p.x);
    const step = rangeDays === 14 ? 3 : 6;
    const picks: string[] = [];
    for (let i = 0; i < pts.length; i += step) {
      picks.push(pts[i].x);
    }
    const last = pts[pts.length - 1]?.x;
    if (last && picks[picks.length - 1] !== last) picks.push(last);
    return picks;
  }, [trendSeries, rangeDays]);

  // 3. Proportional 48-Pill Lifecycle Breakdown
  const lifecyclePills = React.useMemo(() => {
    const totalPills = 48;
    if (totalTasks === 0) {
      return Array.from({ length: totalPills }, () => "empty" as const);
    }

    const segments = [
      { key: "done" as const, count: doneTasks.length },
      { key: "in_progress" as const, count: inProgressCount },
      { key: "in_review" as const, count: inReviewCount },
      { key: "todo" as const, count: todoCount },
    ];

    const rawCounts = segments.map((s) => ({
      key: s.key,
      exact: (s.count / totalTasks) * totalPills,
      count: s.count,
    }));

    const allocated = rawCounts.map((r) => ({
      key: r.key,
      pills: r.count > 0 ? Math.max(1, Math.floor(r.exact)) : 0,
      rem: r.exact - Math.floor(r.exact),
    }));

    let sum = allocated.reduce((acc, a) => acc + a.pills, 0);
    while (sum < totalPills) {
      allocated.sort((a, b) => b.rem - a.rem);
      allocated[0].pills += 1;
      allocated[0].rem = 0;
      sum += 1;
    }
    while (sum > totalPills) {
      const largest = allocated.reduce((prev, cur) =>
        cur.pills > prev.pills ? cur : prev
      );
      if (largest.pills > 1) {
        largest.pills -= 1;
        sum -= 1;
      } else {
        break;
      }
    }

    const order: Array<"done" | "in_progress" | "in_review" | "todo"> = [
      "done",
      "in_progress",
      "in_review",
      "todo",
    ];
    const pillMap = new Map(allocated.map((a) => [a.key, a.pills]));
    const result: Array<"done" | "in_progress" | "in_review" | "todo"> = [];
    for (const key of order) {
      const n = pillMap.get(key) ?? 0;
      for (let i = 0; i < n; i += 1) result.push(key);
    }
    return result;
  }, [totalTasks, doneTasks.length, inProgressCount, inReviewCount, todoCount]);

  // 4. Radar Comparison Data (@nivo/radar) across Priority / Work Pillars
  const radarData = React.useMemo(() => {
    const priorities: Array<{ key: string; label: string }> = [
      { key: "urgent", label: "Urgent" },
      { key: "high", label: "High" },
      { key: "medium", label: "Medium" },
      { key: "low", label: "Low" },
    ];
    return priorities.map((p) => {
      const matching = data.tasks.filter((t) => t.priority === p.key);
      return {
        pillar: p.label,
        Total: matching.length,
        Completed: matching.filter((t) => t.status === "done").length,
      };
    });
  }, [data.tasks]);

  const handleExportCsv = () => {
    const headers = [
      "Project",
      "Task",
      "Work Group",
      "Status",
      "Priority",
      "Due Date",
      "Created At",
    ];
    const rows = data.tasks.map((t) =>
      [
        csvEscape(t.projectName),
        csvEscape(t.title),
        csvEscape(t.phase ?? "General"),
        csvEscape(t.status),
        csvEscape(t.priority),
        csvEscape(t.due_date ?? ""),
        csvEscape(t.created_at.slice(0, 10)),
      ].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shipdesk-report-${rangeDays}d-${data.todayIso}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full px-5 py-7 sm:px-8">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
            Reports and Analytics
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Live insights into deliverable throughput, on-time execution,
            workload balance, and client activity.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* 7D | 14D | 30D Toggle */}
          <div className="inline-flex h-9 items-center gap-0.5 rounded-full border border-border bg-card p-1 shadow-2xs">
            {([7, 14, 30] as RangeDays[]).map((d) => {
              const active = rangeDays === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setRangeDays(d)}
                  className={cn(
                    "h-7 rounded-full px-3 font-mono text-[11px] font-medium transition cursor-pointer",
                    active
                      ? "bg-foreground text-background shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {d}D
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-600 active:scale-[0.98] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1 */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
          <div className="text-xs font-semibold text-foreground">
            Total Deliverables
          </div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            All tracked studio tasks
          </div>
          <div className="mt-4 flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground">
              <Layers className="h-3.5 w-3.5" />
            </span>
            <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground">
              {totalTasks}
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10.5px] font-medium",
                overdueCount > 0
                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              )}
            >
              {overdueCount > 0 ? `${overdueCount} overdue` : "on track"}
            </span>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            {periodTasks.length} created or updated in the last {rangeDays}{" "}
            days.
          </p>
        </div>

        {/* Card 2 */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
          <div className="text-xs font-semibold text-foreground">
            Completion Rate
          </div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            Share of cleared deliverables
          </div>
          <div className="mt-4 flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
            <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground">
              {completionRate}%
            </span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10.5px] font-medium text-emerald-600 dark:text-emerald-400">
              {doneTasks.length} done
            </span>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Measures scoped tasks converted into completed client deliverables.
          </p>
        </div>

        {/* Card 3 */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
          <div className="text-xs font-semibold text-foreground">
            On-Time Delivery
          </div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            Schedule adherence health
          </div>
          <div className="mt-4 flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground">
              <CalendarCheck2 className="h-3.5 w-3.5" />
            </span>
            <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground">
              {onTimeRate}%
            </span>
            <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10.5px] font-medium text-sky-600 dark:text-sky-400">
              {data.projects.length} projects
            </span>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Deliverables staying on or ahead of committed client deadlines.
          </p>
        </div>

        {/* Card 4 */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
          <div className="text-xs font-semibold text-foreground">
            Studio Activity
          </div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            Client collaboration volume ({rangeDays}D)
          </div>
          <div className="mt-4 flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground">
              <Activity className="h-3.5 w-3.5" />
            </span>
            <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground">
              {studioActivityCount}
            </span>
            <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[10.5px] font-medium text-violet-600 dark:text-violet-400">
              {periodMessages.length} msgs · {periodFiles.length} files
            </span>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Messages and private deliverables exchanged across client portals.
          </p>
        </div>
      </div>

      {/* Row 2: Semi-Circle Arc Distribution + Stepped Area Trends */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Workload Distribution (Semi-Circle Nivo Pie) */}
        <section className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Workload Distribution
              </h2>
              <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                Deliverable split by{" "}
                {distMode === "phase" ? "work group" : "project"}.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-border bg-surface/60 p-0.5">
              {(
                [
                  { id: "phase", label: "Group" },
                  { id: "project", label: "Project" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDistMode(tab.id)}
                  className={cn(
                    "rounded-md px-2 py-0.5 text-[10.5px] font-medium transition cursor-pointer",
                    distMode === tab.id
                      ? "bg-background text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {arcData.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-xs text-muted-foreground">
              Add tasks to see workload distribution.
            </div>
          ) : (
            <>
              <div className="relative mx-auto mt-2 h-[200px] w-full max-w-[340px]">
                <ResponsivePie
                  data={arcData}
                  theme={nivoTheme}
                  colors={{ datum: "data.color" }}
                  startAngle={-90}
                  endAngle={90}
                  innerRadius={0.64}
                  padAngle={2.5}
                  cornerRadius={6}
                  activeOuterRadiusOffset={4}
                  enableArcLabels={false}
                  enableArcLinkLabels={false}
                  margin={{ top: 14, right: 16, bottom: 0, left: 16 }}
                  animate
                  motionConfig="gentle"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-5 flex flex-col items-center justify-center text-center">
                  <span className="text-[10.5px] text-muted-foreground">
                    Total
                  </span>
                  <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground">
                    {totalTasks}
                  </span>
                  <span className="text-[10.5px] text-muted-foreground">
                    Deliverables
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5">
                {arcData.slice(0, 8).map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-1.5 text-[11px]"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-mono font-semibold text-foreground">
                      {item.pct}%
                    </span>
                    <span className="max-w-[110px] truncate text-muted-foreground">
                      {item.label}
                    </span>
                  </span>
                ))}
              </div>
            </>
          )}
        </section>

        {/* Stepped Daily Trends (Nivo Line) */}
        <section className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Intake &amp; Completion Trends
              </h2>
              <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                Stepped daily tasks created vs. completed ({rangeDays}D).
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-500" />
                Created
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Completed
              </span>
            </div>
          </div>

          <div className="mt-4 h-[250px] w-full">
            <ResponsiveLine
              data={trendSeries}
              theme={nivoTheme}
              colors={{ datum: "color" }}
              curve="stepAfter"
              margin={{ top: 14, right: 16, bottom: 32, left: 32 }}
              xScale={{ type: "point" }}
              yScale={{
                type: "linear",
                min: 0,
                max: "auto",
                stacked: false,
              }}
              enableArea
              areaOpacity={isDark ? 0.16 : 0.14}
              lineWidth={2}
              enablePoints
              pointSize={5}
              pointColor={isDark ? "#09090b" : "#ffffff"}
              pointBorderWidth={2}
              pointBorderColor={{ from: "seriesColor" }}
              enableGridX={false}
              enableGridY
              axisTop={null}
              axisRight={null}
              axisBottom={{
                tickSize: 0,
                tickPadding: 10,
                tickValues: xTickValues,
              }}
              axisLeft={{
                tickSize: 0,
                tickPadding: 10,
                tickValues: 4,
              }}
              useMesh
              animate
              motionConfig="gentle"
            />
          </div>
        </section>
      </div>

      {/* Row 3: Proportional Pill Lifecycle Breakdown + Priority Radar */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Lifecycle Breakdown */}
        <section className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-7">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Deliverable Breakdown
            </h2>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">
              Proportional split across operational task lifecycle stages.
            </p>

            <div className="mt-5">
              <div className="text-[11px] text-muted-foreground">
                Total Deliverables
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground">
                  {totalTasks}
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10.5px] font-medium text-emerald-600 dark:text-emerald-400">
                  Live
                </span>
              </div>
            </div>

            {/* 48-Pill Proportional Bar */}
            <div
              className="mt-4 grid gap-1"
              style={{
                gridTemplateColumns: `repeat(${lifecyclePills.length}, minmax(0, 1fr))`,
              }}
              aria-label="Task lifecycle proportional bar"
            >
              {lifecyclePills.map((stage, idx) => (
                <span
                  key={idx}
                  className={cn(
                    "h-7 rounded-full transition-colors",
                    stage === "done" && "bg-emerald-500",
                    stage === "in_progress" && "bg-sky-500",
                    stage === "in_review" && "bg-violet-500",
                    stage === "todo" && "bg-amber-500",
                    stage === "empty" && "bg-muted"
                  )}
                />
              ))}
            </div>
          </div>

          {/* Stage Counts Legend */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/70 pt-3.5 text-xs">
            {[
              { label: "Done", count: doneTasks.length, dot: "bg-emerald-500" },
              {
                label: "In Progress",
                count: inProgressCount,
                dot: "bg-sky-500",
              },
              {
                label: "In Review",
                count: inReviewCount,
                dot: "bg-violet-500",
              },
              { label: "To Do", count: todoCount, dot: "bg-amber-500" },
            ].map((s) => (
              <span
                key={s.label}
                className="inline-flex items-center gap-1.5 text-muted-foreground"
              >
                <span className={cn("h-2 w-2 rounded-full", s.dot)} />
                <span>{s.label}</span>
                <span className="font-mono font-semibold text-foreground">
                  {s.count}
                </span>
              </span>
            ))}
          </div>
        </section>

        {/* Priority Performance Radar (Nivo Radar) */}
        <section className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-5">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Priority Comparison
            </h2>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">
              Total workload vs. completed deliverables across priority tiers.
            </p>
          </div>

          <div className="mt-2 h-[220px] w-full">
            <ResponsiveRadar
              data={radarData}
              keys={["Total", "Completed"]}
              indexBy="pillar"
              theme={nivoTheme}
              colors={["#0ea5e9", "#10b981"]}
              margin={{ top: 28, right: 48, bottom: 24, left: 48 }}
              borderWidth={2}
              borderColor={{ from: "color" }}
              gridLevels={4}
              gridShape="linear"
              gridLabelOffset={14}
              dotSize={6}
              dotColor={isDark ? "#09090b" : "#ffffff"}
              dotBorderWidth={2}
              dotBorderColor={{ from: "color" }}
              fillOpacity={0.22}
              blendMode={isDark ? "screen" : "multiply"}
              animate
              motionConfig="gentle"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
