import { DEFAULT_TASK_PHASES } from "@/features/tasks/schemas";
import type { ProjectMemberProfile } from "@/lib/dal/projects";
import type { ProjectTaskItem } from "@/lib/dal/tasks";
import type { TaskPriority, TaskStatus } from "@/types/database";

export type TaskGroupBy =
  | "phase"
  | "status"
  | "priority"
  | "assignee"
  | "due_date"
  | "none";

export const TASK_GROUP_BY_OPTIONS: Array<{
  value: TaskGroupBy;
  label: string;
}> = [
  { value: "phase", label: "Work group" },
  { value: "status", label: "Status" },
  { value: "priority", label: "Priority" },
  { value: "assignee", label: "Assignee" },
  { value: "due_date", label: "Due date" },
  { value: "none", label: "None" },
];

export interface TaskGroupBucket {
  /** Stable key used as column/section/resource id. */
  id: string;
  /** Raw field value for persistence when moving a task into this bucket. */
  value: string | null;
  label: string;
  dotClass?: string;
  countClass?: string;
  avatar?: {
    name: string;
    seed: string;
    avatarUrl: string | null;
  };
  items: ProjectTaskItem[];
}

const STATUS_BUCKETS: Array<{
  status: TaskStatus;
  label: string;
  dotClass: string;
  countClass: string;
}> = [
  {
    status: "todo",
    label: "To Do",
    dotClass: "bg-zinc-400",
    countClass: "bg-muted text-muted-foreground",
  },
  {
    status: "in_progress",
    label: "In Progress",
    dotClass: "bg-blue-500",
    countClass: "bg-blue-500/12 text-blue-500 dark:text-blue-400",
  },
  {
    status: "in_review",
    label: "In Review",
    dotClass: "bg-amber-500",
    countClass: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  },
  {
    status: "done",
    label: "Done",
    dotClass: "bg-emerald-500",
    countClass: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  },
];

const PRIORITY_BUCKETS: Array<{
  priority: TaskPriority;
  label: string;
  dotClass: string;
  countClass: string;
}> = [
  {
    priority: "urgent",
    label: "Urgent",
    dotClass: "bg-red-500",
    countClass: "bg-red-500/12 text-red-500 dark:text-red-400",
  },
  {
    priority: "high",
    label: "High",
    dotClass: "bg-orange-500",
    countClass: "bg-orange-500/12 text-orange-600 dark:text-orange-400",
  },
  {
    priority: "medium",
    label: "Medium",
    dotClass: "bg-amber-500",
    countClass: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  },
  {
    priority: "low",
    label: "Low",
    dotClass: "bg-zinc-400",
    countClass: "bg-muted text-muted-foreground",
  },
];

const DUE_DATE_BUCKETS = [
  {
    id: "due:overdue",
    label: "Overdue",
    dotClass: "bg-red-500",
    countClass: "bg-red-500/12 text-red-500 dark:text-red-400",
  },
  {
    id: "due:today",
    label: "Today",
    dotClass: "bg-amber-500",
    countClass: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
  },
  {
    id: "due:week",
    label: "This week",
    dotClass: "bg-blue-500",
    countClass: "bg-blue-500/12 text-blue-500 dark:text-blue-400",
  },
  {
    id: "due:later",
    label: "Later",
    dotClass: "bg-emerald-500",
    countClass: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "due:none",
    label: "No due date",
    dotClass: "bg-zinc-400",
    countClass: "bg-muted text-muted-foreground",
  },
] as const;

function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days));
  return dt.toISOString().slice(0, 10);
}

function classifyDueDate(task: ProjectTaskItem, todayIso: string): string {
  if (!task.due_date) return "due:none";
  if (task.status !== "done" && task.due_date < todayIso) return "due:overdue";
  if (task.due_date === todayIso) return "due:today";
  const weekEnd = addDaysIso(todayIso, 7);
  if (task.due_date <= weekEnd) return "due:week";
  return "due:later";
}

export function groupTasks(
  tasks: ProjectTaskItem[],
  groupBy: TaskGroupBy,
  members: ProjectMemberProfile[],
  todayIso: string,
  options?: {
    includeEmpty?: boolean;
    customPhases?: string[];
    statusOrder?: TaskStatus[];
  }
): TaskGroupBucket[] {
  const includeEmpty = options?.includeEmpty ?? false;
  const customPhases = options?.customPhases ?? [];

  if (groupBy === "none") {
    return [
      {
        id: "all",
        value: null,
        label: "All tasks",
        countClass: "bg-muted text-muted-foreground",
        items: [...tasks].sort((a, b) => a.position - b.position),
      },
    ];
  }

  if (groupBy === "status") {
    const order = options?.statusOrder ?? [
      "todo",
      "in_progress",
      "in_review",
      "done",
    ];
    const metaByStatus = new Map(STATUS_BUCKETS.map((b) => [b.status, b]));
    const buckets: TaskGroupBucket[] = order.map((st) => {
      const meta = metaByStatus.get(st)!;
      const items = tasks
        .filter((t) => t.status === st)
        .sort((a, b) => a.position - b.position);
      return {
        id: st,
        value: st,
        label: meta.label,
        dotClass: meta.dotClass,
        countClass: meta.countClass,
        items,
      };
    });
    return includeEmpty ? buckets : buckets.filter((b) => b.items.length > 0);
  }

  if (groupBy === "priority") {
    const buckets: TaskGroupBucket[] = PRIORITY_BUCKETS.map((meta) => ({
      id: meta.priority,
      value: meta.priority,
      label: meta.label,
      dotClass: meta.dotClass,
      countClass: meta.countClass,
      items: tasks
        .filter((t) => t.priority === meta.priority)
        .sort((a, b) => a.position - b.position),
    }));
    return includeEmpty ? buckets : buckets.filter((b) => b.items.length > 0);
  }

  if (groupBy === "assignee") {
    const byId = new Map<string, ProjectTaskItem[]>();
    const unassigned: ProjectTaskItem[] = [];
    for (const task of tasks) {
      if (!task.assignee_id) {
        unassigned.push(task);
      } else {
        const list = byId.get(task.assignee_id) ?? [];
        list.push(task);
        byId.set(task.assignee_id, list);
      }
    }

    const buckets: TaskGroupBucket[] = members.map((m) => ({
      id: m.userId,
      value: m.userId,
      label: m.fullName,
      countClass: "bg-muted text-muted-foreground",
      avatar: {
        name: m.fullName,
        seed: m.userId,
        avatarUrl: m.avatarUrl,
      },
      items: (byId.get(m.userId) ?? []).sort((a, b) => a.position - b.position),
    }));

    // Include any assignee not in members (edge case)
    for (const [uid, items] of byId.entries()) {
      if (members.some((m) => m.userId === uid)) continue;
      const sample = items[0];
      buckets.push({
        id: uid,
        value: uid,
        label: sample.assigneeName ?? "Member",
        countClass: "bg-muted text-muted-foreground",
        avatar: {
          name: sample.assigneeName ?? "Member",
          seed: uid,
          avatarUrl: sample.assigneeAvatarUrl,
        },
        items: items.sort((a, b) => a.position - b.position),
      });
    }

    buckets.push({
      id: "__unassigned__",
      value: null,
      label: "Unassigned",
      dotClass: "bg-zinc-400",
      countClass: "bg-muted text-muted-foreground",
      items: unassigned.sort((a, b) => a.position - b.position),
    });

    return includeEmpty ? buckets : buckets.filter((b) => b.items.length > 0);
  }

  if (groupBy === "due_date") {
    const byBucket = new Map<string, ProjectTaskItem[]>();
    for (const task of tasks) {
      const key = classifyDueDate(task, todayIso);
      const list = byBucket.get(key) ?? [];
      list.push(task);
      byBucket.set(key, list);
    }
    const buckets: TaskGroupBucket[] = DUE_DATE_BUCKETS.map((meta) => ({
      id: meta.id,
      value: null,
      label: meta.label,
      dotClass: meta.dotClass,
      countClass: meta.countClass,
      items: (byBucket.get(meta.id) ?? []).sort(
        (a, b) => a.position - b.position
      ),
    }));
    return includeEmpty ? buckets : buckets.filter((b) => b.items.length > 0);
  }

  // groupBy === "phase" (Work group)
  const byPhase = new Map<string, ProjectTaskItem[]>();
  for (const custom of customPhases) {
    const trimmed = custom.trim();
    if (trimmed && !byPhase.has(trimmed)) {
      byPhase.set(trimmed, []);
    }
  }
  for (const task of tasks) {
    const key = task.phase?.trim() || "General";
    const list = byPhase.get(key) ?? [];
    list.push(task);
    byPhase.set(key, list);
  }

  if (includeEmpty && !byPhase.has("General")) {
    byPhase.set("General", []);
  }

  const defaultOrder = new Map<string, number>(
    DEFAULT_TASK_PHASES.map((p, i) => [p.toLowerCase(), i])
  );

  const sortedPhases = Array.from(byPhase.keys()).sort((a, b) => {
    if (a === "General" && b !== "General") return 1;
    if (b === "General" && a !== "General") return -1;
    const ai = defaultOrder.get(a.toLowerCase());
    const bi = defaultOrder.get(b.toLowerCase());
    if (ai !== undefined && bi !== undefined) return ai - bi;
    if (ai !== undefined) return -1;
    if (bi !== undefined) return 1;
    return a.localeCompare(b);
  });

  const buckets: TaskGroupBucket[] = sortedPhases.map((phaseName) => ({
    id: phaseName === "General" ? "__general__" : `phase:${phaseName}`,
    value: phaseName === "General" ? null : phaseName,
    label: phaseName,
    dotClass: phaseName === "General" ? "bg-zinc-400" : "bg-blue-500",
    countClass: "bg-muted text-muted-foreground",
    items: (byPhase.get(phaseName) ?? []).sort(
      (a, b) => a.position - b.position
    ),
  }));

  // Keep user-created empty custom phases visible even when includeEmpty is false
  const customSet = new Set(customPhases.map((p) => p.trim()));
  return includeEmpty
    ? buckets
    : buckets.filter((b) => b.items.length > 0 || customSet.has(b.label));
}
