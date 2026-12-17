"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Plus,
  Search,
  CheckCircle2,
  Circle,
  Clock,
  Pencil,
  Trash2,
  Calendar,
  User2,
  CheckSquare,
  Loader2,
  ChevronDown,
  ChevronRight,
  Check,
  Columns3,
  Flag,
  FolderPlus,
  GanttChart,
  Layers,
  List,
} from "lucide-react";
import {
  createTaskAction,
  deleteTaskAction,
  reorderTasksAction,
  updateTaskAssigneeAction,
  updateTaskPriorityAction,
  updateTaskScheduleAction,
  updateTaskStatusAction,
  type TaskReorderUpdate,
} from "@/features/tasks/actions";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ProjectTasksBoard,
  type BoardGroupMode,
} from "./project-tasks-board";
import { ProjectTasksTimeline } from "./project-tasks-timeline";
import { TaskModal } from "./task-drawer";
import { StudioToast, useStudioToast } from "@/components/ui/studio-toast";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  groupTasks,
  TASK_GROUP_BY_OPTIONS,
  type TaskGroupBy,
} from "@/lib/tasks/grouping";
import { resolveAccent } from "@/lib/accent";
import type { ProjectMemberProfile } from "@/lib/dal/projects";
import type { ProjectTaskItem } from "@/lib/dal/tasks";
import type {
  ProjectMemberRole,
  TaskPriority,
  TaskStatus,
} from "@/types/database";
import { cn } from "@/lib/utils";

type FilterStatus = "all" | TaskStatus;

const STATUS_ORDER: TaskStatus[] = ["in_progress", "in_review", "todo", "done"];
const PRIORITY_ORDER: TaskPriority[] = ["low", "medium", "high", "urgent"];

const STATUS_META: Record<
  TaskStatus,
  { label: string; dot: string; ring: string }
> = {
  in_progress: {
    label: "In Progress",
    dot: "bg-blue-500",
    ring: "border-blue-500/30 bg-blue-500/10 text-blue-400",
  },
  in_review: {
    label: "In Review",
    dot: "bg-amber-500",
    ring: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  },
  todo: {
    label: "To Do",
    dot: "bg-zinc-400",
    ring: "border-border bg-surface text-muted-foreground",
  },
  done: {
    label: "Done",
    dot: "bg-emerald-500",
    ring: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  },
};

const PRIORITY_META: Record<
  TaskPriority,
  { label: string; short: string; dot: string; badgeClass: string }
> = {
  urgent: {
    label: "Urgent",
    short: "Urgent",
    dot: "bg-red-500",
    badgeClass: "border-red-500/35 bg-red-500/12 text-red-400",
  },
  high: {
    label: "High",
    short: "High",
    dot: "bg-orange-500",
    badgeClass: "border-orange-500/30 bg-orange-500/10 text-orange-400",
  },
  medium: {
    label: "Medium",
    short: "Med",
    dot: "bg-amber-500",
    badgeClass: "border-amber-500/25 bg-amber-500/10 text-amber-400",
  },
  low: {
    label: "Low",
    short: "Low",
    dot: "bg-zinc-400",
    badgeClass: "border-border bg-surface text-muted-foreground",
  },
};

function StatusPopover({
  value,
  disabled,
  onChange,
}: {
  value: TaskStatus;
  disabled?: boolean;
  onChange: (next: TaskStatus) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const current = STATUS_META[value];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[11px] font-medium transition hover:brightness-110 disabled:opacity-50 cursor-pointer",
          current.ring
        )}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", current.dot)} />
        <span>{current.label}</span>
        <ChevronDown className="h-3 w-3 opacity-60" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.97 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 z-30 mt-1.5 w-36 overflow-hidden rounded-lg border border-border bg-popover p-1 shadow-lg"
          >
            {(["todo", "in_progress", "in_review", "done"] as TaskStatus[]).map(
              (st) => {
                const meta = STATUS_META[st];
                const selected = st === value;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      if (st !== value) onChange(st);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] transition cursor-pointer",
                      selected
                        ? "bg-accent text-accent-foreground font-medium"
                        : "text-foreground/85 hover:bg-accent/60"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={cn("h-1.5 w-1.5 rounded-full", meta.dot)}
                      />
                      {meta.label}
                    </span>
                    {selected && <Check className="h-3 w-3 opacity-80" />}
                  </button>
                );
              }
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AssigneePopover({
  assigneeId,
  assigneeName,
  assigneeAvatarUrl,
  members,
  canEdit,
  onChange,
}: {
  assigneeId: string | null;
  assigneeName: string | null;
  assigneeAvatarUrl?: string | null;
  members: ProjectMemberProfile[];
  canEdit: boolean;
  onChange: (
    nextId: string | null,
    nextName: string | null,
    nextAvatarUrl: string | null
  ) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!canEdit && !assigneeName) return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={!canEdit}
        onClick={() => canEdit && setOpen((prev) => !prev)}
        title={canEdit ? "Click to assign" : undefined}
        className={cn(
          "inline-flex max-w-[148px] items-center gap-1.5 rounded-full border border-border bg-surface py-0.5 pr-2 text-[10.5px] text-muted-foreground transition",
          assigneeName ? "pl-0.5" : "pl-2",
          canEdit && "hover:border-foreground/30 hover:text-foreground cursor-pointer",
          !assigneeName &&
            "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
        )}
      >
        {assigneeName ? (
          <UserAvatar
            name={assigneeName}
            seed={assigneeId ?? assigneeName}
            avatarUrl={assigneeAvatarUrl}
            size="xs"
            className="h-4 w-4 text-[8px]"
          />
        ) : (
          <User2 className="h-3 w-3 shrink-0" />
        )}
        <span className="truncate">{assigneeName ?? "Assign"}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.97 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 z-30 mt-1.5 w-48 overflow-hidden rounded-lg border border-border bg-popover p-1 shadow-lg"
          >
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                if (assigneeId !== null) onChange(null, null, null);
              }}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] transition cursor-pointer",
                assigneeId === null
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              )}
            >
              <span>Unassigned</span>
              {assigneeId === null && <Check className="h-3 w-3 opacity-80" />}
            </button>
            {members.map((m) => {
              const selected = m.userId === assigneeId;
              return (
                <button
                  key={m.userId}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    if (!selected)
                      onChange(m.userId, m.fullName, m.avatarUrl ?? null);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] transition cursor-pointer",
                    selected
                      ? "bg-accent text-accent-foreground font-medium"
                      : "text-foreground/85 hover:bg-accent/60"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <UserAvatar
                      name={m.fullName}
                      seed={m.userId}
                      avatarUrl={m.avatarUrl}
                      size="xs"
                    />
                    <span className="truncate">
                      {m.fullName}{" "}
                      <span className="text-[10px] opacity-60">({m.role})</span>
                    </span>
                  </span>
                  {selected && <Check className="h-3 w-3 shrink-0 opacity-80" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type OptimisticAction =
  | { type: "status"; taskId: string; status: TaskStatus }
  | { type: "priority"; taskId: string; priority: TaskPriority }
  | {
      type: "assignee";
      taskId: string;
      assigneeId: string | null;
      assigneeName: string | null;
      assigneeAvatarUrl: string | null;
    }
  | {
      type: "schedule";
      taskId: string;
      startDate: string;
      dueDate: string;
    }
  | {
      type: "reorder";
      updates: TaskReorderUpdate[];
      memberMap: Map<string, ProjectMemberProfile>;
    }
  | { type: "delete"; taskId: string };

export function ProjectTasksView({
  projectId,
  myRole,
  currentUserId,
  tasks,
  members,
  accentColor,
}: {
  projectId: string;
  myRole: ProjectMemberRole;
  currentUserId: string;
  tasks: ProjectTaskItem[];
  members: ProjectMemberProfile[];
  accentColor?: string | null;
}) {
  const router = useRouter();
  const palette = resolveAccent(accentColor);
  const isOwner = myRole === "owner";
  const { toast, showToast } = useStudioToast();

  const [optimisticTasks, applyOptimistic] = React.useOptimistic(
    tasks,
    (state: ProjectTaskItem[], action: OptimisticAction) => {
      if (action.type === "status") {
        return state.map((t) =>
          t.id === action.taskId
            ? {
                ...t,
                status: action.status,
                isOverdue: action.status === "done" ? false : t.isOverdue,
              }
            : t
        );
      }
      if (action.type === "priority") {
        return state.map((t) =>
          t.id === action.taskId ? { ...t, priority: action.priority } : t
        );
      }
      if (action.type === "assignee") {
        return state.map((t) =>
          t.id === action.taskId
            ? {
                ...t,
                assignee_id: action.assigneeId,
                assigneeName: action.assigneeName,
                assigneeAvatarUrl: action.assigneeAvatarUrl,
              }
            : t
        );
      }
      if (action.type === "schedule") {
        const todayIso = new Date().toISOString().slice(0, 10);
        return state.map((t) =>
          t.id === action.taskId
            ? {
                ...t,
                start_date: action.startDate,
                due_date: action.dueDate,
                isOverdue: t.status !== "done" && action.dueDate < todayIso,
              }
            : t
        );
      }
      if (action.type === "reorder") {
        const byId = new Map(action.updates.map((u) => [u.id, u]));
        const todayIso = new Date().toISOString().slice(0, 10);
        return state.map((t) => {
          const patch = byId.get(t.id);
          if (!patch) return t;
          const nextStatus = patch.status ?? t.status;
          const nextAssigneeId =
            patch.assigneeId !== undefined ? patch.assigneeId : t.assignee_id;
          const nextMember =
            nextAssigneeId ? action.memberMap.get(nextAssigneeId) : null;
          return {
            ...t,
            status: nextStatus,
            priority: patch.priority ?? t.priority,
            assignee_id: nextAssigneeId,
            assigneeName:
              patch.assigneeId !== undefined
                ? (nextMember?.fullName ?? null)
                : t.assigneeName,
            assigneeAvatarUrl:
              patch.assigneeId !== undefined
                ? (nextMember?.avatarUrl ?? null)
                : t.assigneeAvatarUrl,
            phase: patch.phase !== undefined ? patch.phase : t.phase,
            position: patch.position,
            isOverdue:
              Boolean(t.due_date) &&
              nextStatus !== "done" &&
              (t.due_date as string) < todayIso,
          };
        });
      }
      return state.filter((t) => t.id !== action.taskId);
    }
  );

  const [viewMode, setViewMode] = React.useState<
    "timeline" | "board" | "list"
  >("timeline");
  const [groupByOverride, setGroupByOverride] =
    React.useState<TaskGroupBy | null>(null);
  const activeGroupBy: TaskGroupBy =
    groupByOverride ?? (viewMode === "timeline" ? "phase" : "status");

  const [customGroups, setCustomGroups] = React.useState<string[]>([]);
  const [addGroupOpen, setAddGroupOpen] = React.useState(false);
  const [newGroupName, setNewGroupName] = React.useState("");

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(
        `shipdesk:project:${projectId}:groups`
      );
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCustomGroups(
            parsed.filter((v): v is string => typeof v === "string" && v.trim().length > 0)
          );
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [projectId]);

  const handleAddCustomGroup = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) return;

    setCustomGroups((prev) => {
      if (prev.some((g) => g.toLowerCase() === trimmed.toLowerCase())) {
        return prev;
      }
      const next = [...prev, trimmed];
      try {
        window.localStorage.setItem(
          `shipdesk:project:${projectId}:groups`,
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });

    setNewGroupName("");
    setAddGroupOpen(false);
    setGroupByOverride("phase");
    showToast(`Added group "${trimmed}"`);
  };
  const [statusFilter, setStatusFilter] = React.useState<FilterStatus>("all");
  const [query, setQuery] = React.useState("");
  const [quickTitle, setQuickTitle] = React.useState("");
  const [quickPriority, setQuickPriority] =
    React.useState<TaskPriority>("medium");
  const [quickAdding, setQuickAdding] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<ProjectTaskItem | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null
  );
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(
    null
  );
  const [collapsedGroups, setCollapsedGroups] = React.useState<
    Record<string, boolean>
  >({});

  const searchRef = React.useRef<HTMLInputElement | null>(null);

  const filtered = React.useMemo(() => {
    return optimisticTasks.filter((t) => {
      if (
        viewMode !== "board" &&
        statusFilter !== "all" &&
        t.status !== statusFilter
      ) {
        return false;
      }
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        (t.description?.toLowerCase().includes(q) ?? false) ||
        (t.phase?.toLowerCase().includes(q) ?? false) ||
        (t.assigneeName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [optimisticTasks, viewMode, statusFilter, query]);

  const memberMap = React.useMemo(
    () => new Map(members.map((m) => [m.userId, m])),
    [members]
  );

  const phaseOptions = React.useMemo(() => {
    const set = new Set<string>(customGroups);
    for (const t of optimisticTasks) {
      if (t.phase?.trim()) set.add(t.phase.trim());
    }
    return Array.from(set);
  }, [optimisticTasks, customGroups]);

  const groups = React.useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    return groupTasks(filtered, activeGroupBy, members, todayIso, {
      customPhases: customGroups,
      statusOrder: STATUS_ORDER,
    });
  }, [filtered, activeGroupBy, members, customGroups]);

  const visibleTaskList = React.useMemo(
    () =>
      groups.flatMap((g) => (collapsedGroups[g.id] ? [] : g.items)),
    [groups, collapsedGroups]
  );

  const handleStatusChange = React.useCallback(
    (task: ProjectTaskItem, nextStatus: TaskStatus) => {
      React.startTransition(async () => {
        applyOptimistic({
          type: "status",
          taskId: task.id,
          status: nextStatus,
        });
        const res = await updateTaskStatusAction(
          projectId,
          task.id,
          nextStatus
        );
        if (res.error) {
          showToast(res.error, "error");
        } else {
          showToast(
            nextStatus === "done"
              ? `Completed "${task.title}"`
              : `Moved to ${STATUS_META[nextStatus].label}`
          );
        }
        router.refresh();
      });
    },
    [applyOptimistic, projectId, router, showToast]
  );

  const openEdit = React.useCallback(
    (task: ProjectTaskItem) => {
      if (!isOwner) return;
      setConfirmDeleteId(null);
      setEditingTask(task);
      setDrawerOpen(true);
    },
    [isOwner, setConfirmDeleteId, setEditingTask, setDrawerOpen]
  );

  // Linear-style keyboard shortcuts: /, C, J/K or Up/Down, Space (toggle), E (edit), Esc
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (drawerOpen) return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if (isTyping) return;

      if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }

      if (
        (e.key === "c" || e.key === "C") &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        isOwner
      ) {
        e.preventDefault();
        setEditingTask(null);
        setDrawerOpen(true);
        return;
      }

      if (e.key === "Escape") {
        setSelectedTaskId(null);
        setConfirmDeleteId(null);
        return;
      }

      if (visibleTaskList.length === 0) return;

      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        setSelectedTaskId((prev) => {
          const idx = prev
            ? visibleTaskList.findIndex((t) => t.id === prev)
            : -1;
          return visibleTaskList[(idx + 1) % visibleTaskList.length].id;
        });
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        setSelectedTaskId((prev) => {
          const idx = prev
            ? visibleTaskList.findIndex((t) => t.id === prev)
            : 0;
          return visibleTaskList[
            (idx - 1 + visibleTaskList.length) % visibleTaskList.length
          ].id;
        });
      } else if (e.key === " " && selectedTaskId) {
        const active = visibleTaskList.find((t) => t.id === selectedTaskId);
        if (active) {
          e.preventDefault();
          handleStatusChange(active, active.status === "done" ? "todo" : "done");
        }
      } else if ((e.key === "e" || e.key === "E") && selectedTaskId && isOwner) {
        const active = visibleTaskList.find((t) => t.id === selectedTaskId);
        if (active) {
          e.preventDefault();
          openEdit(active);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    drawerOpen,
    isOwner,
    visibleTaskList,
    selectedTaskId,
    handleStatusChange,
    openEdit,
  ]);

  const handleQuickAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title || !isOwner) return;

    setQuickAdding(true);
    const res = await createTaskAction(projectId, {
      title,
      status: statusFilter === "all" ? "todo" : statusFilter,
      priority: quickPriority,
    });
    setQuickAdding(false);

    if (res.error) {
      showToast(res.error, "error");
      return;
    }

    setQuickTitle("");
    showToast(`Added "${title}"`);
    router.refresh();
  };

  const handleCyclePriority = (task: ProjectTaskItem) => {
    if (!isOwner) return;
    const nextIdx =
      (PRIORITY_ORDER.indexOf(task.priority) + 1) % PRIORITY_ORDER.length;
    const nextPriority = PRIORITY_ORDER[nextIdx];

    React.startTransition(async () => {
      applyOptimistic({
        type: "priority",
        taskId: task.id,
        priority: nextPriority,
      });
      const res = await updateTaskPriorityAction(
        projectId,
        task.id,
        nextPriority
      );
      if (res.error) {
        showToast(res.error, "error");
      } else {
        showToast(`Priority set to ${PRIORITY_META[nextPriority].label}`);
      }
      router.refresh();
    });
  };

  const handleAssigneeChange = (
    task: ProjectTaskItem,
    assigneeId: string | null,
    assigneeName: string | null,
    assigneeAvatarUrl: string | null
  ) => {
    if (!isOwner) return;
    React.startTransition(async () => {
      applyOptimistic({
        type: "assignee",
        taskId: task.id,
        assigneeId,
        assigneeName,
        assigneeAvatarUrl,
      });
      const res = await updateTaskAssigneeAction(
        projectId,
        task.id,
        assigneeId
      );
      if (res.error) {
        showToast(res.error, "error");
      } else {
        showToast(
          assigneeName ? `Assigned to ${assigneeName}` : "Unassigned task"
        );
      }
      router.refresh();
    });
  };

  const handleDeleteTask = (task: ProjectTaskItem) => {
    if (!isOwner) return;
    setConfirmDeleteId(null);

    React.startTransition(async () => {
      applyOptimistic({ type: "delete", taskId: task.id });
      const res = await deleteTaskAction(projectId, task.id);
      if (res.error) {
        showToast(res.error, "error");
      } else {
        showToast(`Deleted "${task.title}"`);
      }
      router.refresh();
    });
  };

  const handleScheduleChange = React.useCallback(
    (task: ProjectTaskItem, startDate: string, dueDate: string) => {
      if (!isOwner) return;
      React.startTransition(async () => {
        applyOptimistic({
          type: "schedule",
          taskId: task.id,
          startDate,
          dueDate,
        });
        const res = await updateTaskScheduleAction(projectId, task.id, {
          startDate,
          dueDate,
        });
        if (res.error) {
          showToast(res.error, "error");
        } else {
          showToast(`Rescheduled "${task.title}"`);
        }
        router.refresh();
      });
    },
    [applyOptimistic, isOwner, projectId, router, showToast]
  );

  const handleQuickAddInGroup = React.useCallback(
    async (
      mode: BoardGroupMode,
      groupValue: string | null,
      title: string
    ) => {
      if (!isOwner) return;
      const payload = {
        title,
        status: (mode === "status" && groupValue
          ? groupValue
          : "todo") as TaskStatus,
        priority: (mode === "priority" && groupValue
          ? groupValue
          : "medium") as TaskPriority,
        assigneeId: mode === "assignee" ? groupValue : null,
        phase: mode === "phase" ? groupValue : null,
      };
      const res = await createTaskAction(projectId, payload);
      if (res.error) {
        showToast(res.error, "error");
        return;
      }
      showToast(`Added "${title}"`);
      router.refresh();
    },
    [isOwner, projectId, router, showToast]
  );

  const handleReorderTasks = React.useCallback(
    async (updates: TaskReorderUpdate[]): Promise<boolean> => {
      React.startTransition(() => {
        applyOptimistic({ type: "reorder", updates, memberMap });
      });
      const res = await reorderTasksAction(projectId, updates);
      if (res.error) {
        showToast(res.error, "error");
        router.refresh();
        return false;
      }
      router.refresh();
      return true;
    },
    [applyOptimistic, memberMap, projectId, router, showToast]
  );

  const openCreate = () => {
    setEditingTask(null);
    setDrawerOpen(true);
  };

  const totalCount = optimisticTasks.length;
  const doneCount = optimisticTasks.filter((t) => t.status === "done").length;
  const openCount = totalCount - doneCount;
  const progressPct =
    totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
      {/* Top Header + Live Progress */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Project Tasks
            </h2>
            {totalCount > 0 && (
              <span className="rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground">
                {progressPct}% done
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {openCount} open · {doneCount} completed
            {isOwner
              ? " · Press ↑↓ to navigate, Space to complete, E to edit"
              : " · Click any status pill to update progress"}
          </p>

          {totalCount > 0 && (
            <div className="mt-3 h-1 w-full max-w-xs overflow-hidden rounded-full bg-border/70">
              <motion.div
                className={cn("h-full rounded-full", palette.bg)}
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {/* Timeline / Board / List View Switcher */}
          <div
            role="tablist"
            aria-label="Task view mode"
            className="inline-flex h-9 items-center gap-0.5 rounded-lg border border-border bg-surface/60 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "timeline"}
              onClick={() => setViewMode("timeline")}
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition cursor-pointer",
                viewMode === "timeline"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <GanttChart className="h-3.5 w-3.5" />
              <span>Timeline</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "board"}
              onClick={() => setViewMode("board")}
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition cursor-pointer",
                viewMode === "board"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Columns3 className="h-3.5 w-3.5" />
              <span>Board</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "list"}
              onClick={() => setViewMode("list")}
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition cursor-pointer",
                viewMode === "list"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
          </div>

          {isOwner && (
            <button
              type="button"
              onClick={openCreate}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-medium shadow-xs transition active:scale-[0.98] cursor-pointer",
                palette.bg,
                palette.bgHover
              )}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Task</span>
              <kbd className="hidden rounded bg-black/20 px-1.5 py-0.5 font-mono text-[10px] leading-none opacity-85 sm:inline-block">
                C
              </kbd>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {viewMode !== "board" ? (
          <div className="no-scrollbar flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-lg border border-border bg-surface/60 p-1">
            {(
              [
                { id: "all", label: "All" },
                { id: "todo", label: "To Do" },
                { id: "in_progress", label: "In Progress" },
                { id: "in_review", label: "In Review" },
                { id: "done", label: "Done" },
              ] as { id: FilterStatus; label: string }[]
            ).map((tab) => {
              const active = statusFilter === tab.id;
              const count =
                tab.id === "all"
                  ? totalCount
                  : optimisticTasks.filter((t) => t.status === tab.id).length;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition cursor-pointer",
                    active
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                  <span className="font-mono text-[10px] opacity-65">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            {isOwner
              ? "Drag cards across columns to update status or reorder priorities."
              : "Drag cards assigned to you to update their progress."}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {/* Group by Selector */}
          <Select
            value={activeGroupBy}
            onValueChange={(v) => setGroupByOverride(v as TaskGroupBy)}
          >
            <SelectTrigger
              aria-label="Group tasks by"
              size="sm"
              className="h-9 w-auto min-w-[144px] gap-1.5 rounded-lg border-border bg-background px-2.5 text-xs shadow-none"
            >
              <Layers className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <span className="text-muted-foreground">Group:</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {TASK_GROUP_BY_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  <span className="text-xs">{opt.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Owner + Add group Popover */}
          {isOwner && (
            <Popover open={addGroupOpen} onOpenChange={setAddGroupOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Add group</span>
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-64 p-3">
                <form onSubmit={handleAddCustomGroup} className="space-y-2.5">
                  <div className="space-y-1">
                    <label
                      htmlFor="new-task-group-name"
                      className="block text-xs font-medium text-foreground"
                    >
                      New work group
                    </label>
                    <p className="text-[11px] text-muted-foreground">
                      Create a group to organize tasks across Timeline, Board,
                      and List.
                    </p>
                  </div>
                  <input
                    id="new-task-group-name"
                    type="text"
                    autoFocus
                    maxLength={60}
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="e.g. Discovery, QA, Launch"
                    className="h-8 w-full rounded-md border border-border bg-background px-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAddGroupOpen(false)}
                      className="inline-flex h-7 items-center rounded-md px-2 text-xs text-muted-foreground transition hover:bg-surface hover:text-foreground cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!newGroupName.trim()}
                      className="inline-flex h-7 items-center rounded-md bg-foreground px-2.5 text-xs font-medium text-background transition hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                      Create
                    </button>
                  </div>
                </form>
              </PopoverContent>
            </Popover>
          )}

          <div className="relative w-full sm:w-52">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks... ( / )"
              className="h-9 w-full rounded-lg border border-border bg-background pr-3 pl-8 text-base text-foreground placeholder:text-muted-foreground transition focus:border-foreground/40 focus:outline-none sm:text-xs"
            />
          </div>
        </div>
      </div>

      {/* Owner Quick-Add Bar with Inline Priority Cycle */}
      {isOwner && (
        <form
          onSubmit={handleQuickAdd}
          className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 transition focus-within:border-foreground/30 focus-within:ring-2 focus-within:ring-foreground/5"
        >
          <Plus className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Quick-add a task and press Enter…"
            className="h-7 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none sm:text-sm"
          />

          <button
            type="button"
            onClick={() => {
              const next =
                PRIORITY_ORDER[
                  (PRIORITY_ORDER.indexOf(quickPriority) + 1) %
                    PRIORITY_ORDER.length
                ];
              setQuickPriority(next);
            }}
            title="Click to cycle priority"
            className={cn(
              "inline-flex h-6 shrink-0 items-center gap-1 rounded-full border px-2 text-[10.5px] font-medium transition hover:brightness-110 cursor-pointer",
              PRIORITY_META[quickPriority].badgeClass
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                PRIORITY_META[quickPriority].dot
              )}
            />
            {PRIORITY_META[quickPriority].short}
          </button>

          {quickTitle.trim() && (
            <button
              type="submit"
              disabled={quickAdding}
              className={cn(
                "inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-medium transition active:scale-[0.97] cursor-pointer",
                palette.bg,
                palette.bgHover
              )}
            >
              {quickAdding ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                "Add"
              )}
            </button>
          )}
        </form>
      )}

      {/* Timeline, Board, or List View */}
      {filtered.length === 0 && (viewMode !== "board" || query.trim() !== "") ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/30 px-6 py-16 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
            <CheckSquare className="h-5 w-5" />
          </span>
          <h3 className="mt-4 text-sm font-semibold text-foreground">
            {totalCount === 0 ? "No tasks yet" : "No matching tasks"}
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
            {totalCount === 0
              ? isOwner
                ? "Type in the quick-add bar above or press C to create your first deliverable."
                : "Your freelancer hasn't added any tasks to this project yet."
              : "Try clearing your search query or switching status tabs."}
          </p>
        </div>
      ) : viewMode === "timeline" ? (
        <ProjectTasksTimeline
          tasks={filtered}
          members={members}
          groupBy={activeGroupBy}
          customPhases={customGroups}
          myRole={myRole}
          onSelectTask={openEdit}
          onCreateTask={openCreate}
          onScheduleChange={handleScheduleChange}
        />
      ) : viewMode === "board" ? (
        <ProjectTasksBoard
          tasks={filtered}
          members={members}
          groupBy={activeGroupBy}
          customPhases={customGroups}
          myRole={myRole}
          currentUserId={currentUserId}
          onSelectTask={openEdit}
          onQuickAddInGroup={handleQuickAddInGroup}
          onReorder={handleReorderTasks}
        />
      ) : (
        <div className="mt-6 space-y-6">
          {groups.map((group) => {
            const isFlat = activeGroupBy === "none";
            const isCollapsed = !isFlat && Boolean(collapsedGroups[group.id]);

            return (
              <section key={group.id}>
                {!isFlat && (
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedGroups((prev) => ({
                        ...prev,
                        [group.id]: !prev[group.id],
                      }))
                    }
                    className="mb-2 inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-left transition hover:bg-surface cursor-pointer"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                    {group.avatar ? (
                      <UserAvatar
                        name={group.avatar.name}
                        seed={group.avatar.seed}
                        avatarUrl={group.avatar.avatarUrl}
                        size="xs"
                      />
                    ) : (
                      group.dotClass && (
                        <span
                          className={cn("h-2 w-2 rounded-full", group.dotClass)}
                        />
                      )
                    )}
                    <h3 className="text-xs font-semibold tracking-tight text-foreground">
                      {group.label}
                    </h3>
                    <span className="font-mono text-[10.5px] text-muted-foreground">
                      {group.items.length}
                    </span>
                  </button>
                )}

                {!isCollapsed && (
                  <div className="divide-y divide-border rounded-xl border border-border bg-card">
                    {group.items.length === 0 ? (
                      <div className="px-4 py-5 text-center text-xs text-muted-foreground">
                        No tasks in {group.label} yet.
                      </div>
                    ) : (
                    <AnimatePresence initial={false}>
                      {group.items.map((task) => {
                        const isDone = task.status === "done";
                        const pMeta = PRIORITY_META[task.priority];
                        const confirmingDelete = confirmDeleteId === task.id;
                        const isSelected = selectedTaskId === task.id;

                        return (
                          <motion.div
                            key={task.id}
                            layout="position"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{
                              duration: 0.18,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            onMouseEnter={() => setSelectedTaskId(task.id)}
                            onMouseLeave={() => {
                              if (confirmingDelete) setConfirmDeleteId(null);
                            }}
                            className={cn(
                              "group relative flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors first:rounded-t-xl last:rounded-b-xl sm:flex-nowrap",
                              isSelected ? "bg-surface/80" : "hover:bg-surface/75"
                            )}
                          >
                            {/* Subtle hover / keyboard-selection accent bar on left edge */}
                            <span
                              className={cn(
                                "pointer-events-none absolute top-2 bottom-2 left-0 w-[2px] rounded-r-full transition-opacity duration-150",
                                palette.bg,
                                isSelected
                                  ? "opacity-100"
                                  : "opacity-0 group-hover:opacity-100"
                              )}
                            />

                            {/* Left: Completion Toggle + Title + Notes */}
                            <div className="flex min-w-0 flex-1 items-start gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(
                                    task,
                                    isDone ? "todo" : "done"
                                  )
                                }
                                aria-label={
                                  isDone
                                    ? "Mark task as to do"
                                    : "Mark task done"
                                }
                                className="mt-0.5 shrink-0 text-muted-foreground transition-transform hover:scale-110 hover:text-foreground active:scale-95 cursor-pointer"
                              >
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                ) : (
                                  <Circle className="h-4 w-4" />
                                )}
                              </button>

                              <div className="min-w-0 flex-1">
                                <button
                                  type="button"
                                  onClick={() => openEdit(task)}
                                  className={cn(
                                    "text-left text-sm font-medium transition-colors",
                                    isDone
                                      ? "text-muted-foreground line-through"
                                      : "text-foreground",
                                    isOwner
                                      ? "hover:text-foreground/80 cursor-pointer"
                                      : "cursor-default"
                                  )}
                                >
                                  {task.title}
                                </button>
                                {task.description && (
                                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                                    {task.description}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Right: Hover-Revealed Owner Actions + Metadata + Status Popover */}
                            <div className="flex shrink-0 flex-wrap items-center gap-2 pl-7 sm:pl-0">
                              {isOwner && (
                                <div
                                  className={cn(
                                    "flex items-center gap-0.5 rounded-lg border border-border/80 bg-background/95 p-0.5 shadow-xs transition-all duration-150",
                                    confirmingDelete || isSelected
                                      ? "opacity-100 translate-x-0 pointer-events-auto"
                                      : "opacity-100 sm:pointer-events-none sm:translate-x-1 sm:opacity-0 sm:group-hover:pointer-events-auto sm:group-hover:translate-x-0 sm:group-hover:opacity-100"
                                  )}
                                >
                                  {confirmingDelete ? (
                                    <div className="flex items-center gap-1 px-1">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteTask(task)}
                                        className="rounded px-2 py-0.5 text-[10.5px] font-semibold text-red-400 transition hover:bg-red-500/15 cursor-pointer"
                                      >
                                        Confirm delete
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="rounded px-1.5 py-0.5 text-[10.5px] text-muted-foreground transition hover:text-foreground cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleCyclePriority(task)
                                        }
                                        title="Cycle priority"
                                        aria-label={`Cycle priority for ${task.title}`}
                                        className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground cursor-pointer"
                                      >
                                        <Flag className="h-3 w-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => openEdit(task)}
                                        title="Edit task (E)"
                                        aria-label={`Edit ${task.title}`}
                                        className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground cursor-pointer"
                                      >
                                        <Pencil className="h-3 w-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setConfirmDeleteId(task.id)
                                        }
                                        title="Delete task"
                                        aria-label={`Delete ${task.title}`}
                                        className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              )}

                              <button
                                type="button"
                                disabled={!isOwner}
                                onClick={() => handleCyclePriority(task)}
                                title={
                                  isOwner
                                    ? "Click to cycle priority"
                                    : undefined
                                }
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium transition",
                                  pMeta.badgeClass,
                                  isOwner &&
                                    "hover:brightness-110 cursor-pointer"
                                )}
                              >
                                <span
                                  className={cn(
                                    "h-1.5 w-1.5 rounded-full",
                                    pMeta.dot
                                  )}
                                />
                                {pMeta.label}
                              </button>

                              <AssigneePopover
                                assigneeId={task.assignee_id}
                                assigneeName={task.assigneeName}
                                assigneeAvatarUrl={task.assigneeAvatarUrl}
                                members={members}
                                canEdit={isOwner}
                                onChange={(id, name, avatarUrl) =>
                                  handleAssigneeChange(
                                    task,
                                    id,
                                    name,
                                    avatarUrl
                                  )
                                }
                              />

                              {task.due_date && (
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-1 font-mono text-[10.5px]",
                                    task.isOverdue
                                      ? "font-medium text-red-400"
                                      : "text-muted-foreground"
                                  )}
                                >
                                  {task.isOverdue ? (
                                    <Clock className="h-3 w-3" />
                                  ) : (
                                    <Calendar className="h-3 w-3" />
                                  )}
                                  {task.due_date}
                                </span>
                              )}

                              <StatusPopover
                                value={task.status}
                                onChange={(next) =>
                                  handleStatusChange(task, next)
                                }
                              />
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      <StudioToast toast={toast} accentColor={accentColor} />

      {isOwner && (
        <TaskModal
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          projectId={projectId}
          task={editingTask}
          members={members}
          phaseOptions={phaseOptions}
          accentColor={accentColor}
        />
      )}
    </div>
  );
}
