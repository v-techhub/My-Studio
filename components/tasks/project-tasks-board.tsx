"use client";

import * as React from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  GripVertical,
  Plus,
  X,
} from "lucide-react";
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
  type KanbanCommitMeta,
} from "@/components/reui/kanban";
import { LoadingState } from "@/components/ui/thinking-orb";
import { UserAvatar } from "@/components/ui/user-avatar";
import type { TaskReorderUpdate } from "@/features/tasks/actions";
import type { ProjectMemberProfile } from "@/lib/dal/projects";
import type { ProjectTaskItem } from "@/lib/dal/tasks";
import {
  groupTasks,
  type TaskGroupBucket,
  type TaskGroupBy,
} from "@/lib/tasks/grouping";
import type {
  ProjectMemberRole,
  TaskPriority,
  TaskStatus,
} from "@/types/database";
import { cn } from "@/lib/utils";

export type BoardGroupMode = "status" | "priority" | "assignee" | "phase";

const PRIORITY_STYLE: Record<
  TaskPriority,
  { label: string; dot: string; pill: string }
> = {
  urgent: {
    label: "Urgent",
    dot: "bg-red-500",
    pill: "border-red-500/30 bg-red-500/10 text-red-500 dark:text-red-400",
  },
  high: {
    label: "High",
    dot: "bg-orange-500",
    pill: "border-orange-500/25 bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
  medium: {
    label: "Med",
    dot: "bg-amber-500",
    pill: "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  low: {
    label: "Low",
    dot: "bg-zinc-400",
    pill: "border-border bg-surface text-muted-foreground",
  },
};

function resolveBoardGroupMode(groupBy: TaskGroupBy): BoardGroupMode {
  if (
    groupBy === "status" ||
    groupBy === "priority" ||
    groupBy === "assignee" ||
    groupBy === "phase"
  ) {
    return groupBy;
  }
  return "status";
}

function bucketsToColumnMap(
  buckets: TaskGroupBucket[]
): Record<string, ProjectTaskItem[]> {
  const map: Record<string, ProjectTaskItem[]> = {};
  for (const bucket of buckets) {
    map[bucket.id] = bucket.items;
  }
  return map;
}

const KanbanTaskCard = React.memo(function KanbanTaskCard({
  task,
  canDrag,
  canOpen,
  isOverlay,
  onOpen,
}: {
  task: ProjectTaskItem;
  canDrag: boolean;
  canOpen: boolean;
  isOverlay?: boolean;
  onOpen?: (task: ProjectTaskItem) => void;
}) {
  const isDone = task.status === "done";
  const pMeta = PRIORITY_STYLE[task.priority];
  const hasFooter = Boolean(task.assigneeName || task.due_date);

  const cardBody = (
    <div
      role={canOpen && !isOverlay ? "button" : undefined}
      tabIndex={canOpen && !isOverlay ? 0 : undefined}
      onClick={() => {
        if (canOpen && !isOverlay && onOpen) onOpen(task);
      }}
      onKeyDown={(e) => {
        if (
          canOpen &&
          !isOverlay &&
          onOpen &&
          (e.key === "Enter" || e.key === " ")
        ) {
          e.preventDefault();
          onOpen(task);
        }
      }}
      className={cn(
        "group/card relative rounded-xl border border-border bg-card p-3 text-left transition-[border-color,box-shadow,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isOverlay
          ? "rotate-[1.25deg] scale-[1.02] border-foreground/25 shadow-xl ring-1 ring-border/80"
          : "shadow-2xs hover:border-foreground/25",
        canOpen && !isOverlay && "cursor-pointer"
      )}
    >
      {/* Top row: phase + priority + subtle drag grip */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {task.phase && (
            <span className="max-w-[120px] truncate rounded-md border border-border/70 bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {task.phase}
            </span>
          )}
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-medium",
              pMeta.pill
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", pMeta.dot)} />
            {pMeta.label}
          </span>
        </div>

        {canDrag && (
          <span
            aria-hidden="true"
            className={cn(
              "shrink-0 text-muted-foreground/60 transition-opacity",
              isOverlay
                ? "opacity-100"
                : "opacity-0 group-hover/card:opacity-100"
            )}
          >
            <GripVertical className="h-3.5 w-3.5" />
          </span>
        )}
      </div>

      {/* Title & Description */}
      <div className="mt-2 flex items-start gap-1.5">
        {isDone && (
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
        )}
        <p
          className={cn(
            "text-[13px] font-medium leading-snug break-words",
            isDone ? "text-muted-foreground line-through" : "text-foreground"
          )}
        >
          {task.title}
        </p>
      </div>

      {task.description && (
        <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
          {task.description}
        </p>
      )}

      {/* Footer: Assignee & Due date */}
      {hasFooter && (
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/60 pt-2">
          {task.assigneeName ? (
            <span
              title={task.assigneeName}
              className="inline-flex min-w-0 items-center gap-1.5"
            >
              <UserAvatar
                name={task.assigneeName}
                seed={task.assignee_id ?? task.assigneeName}
                avatarUrl={task.assigneeAvatarUrl}
                size="xs"
              />
              <span className="truncate text-[11px] text-muted-foreground">
                {task.assigneeName.split(" ")[0]}
              </span>
            </span>
          ) : (
            <span />
          )}

          {task.due_date && (
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px]",
                task.isOverdue
                  ? "bg-red-500/12 font-medium text-red-500 dark:text-red-400"
                  : "bg-surface text-muted-foreground"
              )}
            >
              {task.isOverdue ? (
                <Clock className="h-2.5 w-2.5" />
              ) : (
                <Calendar className="h-2.5 w-2.5" />
              )}
              {task.due_date}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (canDrag && !isOverlay) {
    return (
      <KanbanItemHandle cursor className="block w-full">
        {cardBody}
      </KanbanItemHandle>
    );
  }

  return cardBody;
});

function InlineColumnComposer({
  columnLabel,
  onSubmit,
  onCancel,
}: {
  columnLabel: string;
  onSubmit: (title: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [title, setTitle] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    await onSubmit(trimmed);
    setSaving(false);
    setTitle("");
    onCancel();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-foreground/25 bg-card p-2.5 shadow-xs"
    >
      <input
        type="text"
        autoFocus
        disabled={saving}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") onCancel();
        }}
        placeholder={`Add to ${columnLabel}…`}
        className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-50"
      />
      <div className="mt-2 flex items-center justify-end gap-1.5">
        <button
          type="button"
          disabled={saving}
          onClick={onCancel}
          className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] text-muted-foreground transition hover:bg-surface hover:text-foreground cursor-pointer"
        >
          <X className="h-3 w-3" />
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || !title.trim()}
          className="inline-flex h-7 items-center rounded-md bg-foreground px-2.5 text-[11px] font-medium text-background transition hover:opacity-90 disabled:opacity-50 cursor-pointer"
        >
          {saving ? <LoadingState>Saving…</LoadingState> : "Add"}
        </button>
      </div>
    </form>
  );
}

export function ProjectTasksBoard({
  tasks,
  members,
  groupBy,
  customPhases,
  myRole,
  currentUserId,
  onSelectTask,
  onQuickAddInGroup,
  onReorder,
}: {
  tasks: ProjectTaskItem[];
  members: ProjectMemberProfile[];
  groupBy: TaskGroupBy;
  customPhases: string[];
  myRole: ProjectMemberRole;
  currentUserId: string;
  onSelectTask: (task: ProjectTaskItem) => void;
  onQuickAddInGroup: (
    mode: BoardGroupMode,
    groupValue: string | null,
    title: string
  ) => Promise<void>;
  onReorder: (updates: TaskReorderUpdate[]) => Promise<boolean>;
}) {
  const isOwner = myRole === "owner";
  const boardMode = resolveBoardGroupMode(groupBy);

  const buckets = React.useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    return groupTasks(tasks, boardMode, members, todayIso, {
      includeEmpty: true,
      customPhases,
    });
  }, [tasks, boardMode, members, customPhases]);

  const bucketById = React.useMemo(
    () => new Map(buckets.map((b) => [b.id, b])),
    [buckets]
  );

  const [columns, setColumns] = React.useState<
    Record<string, ProjectTaskItem[]>
  >(() => bucketsToColumnMap(buckets));
  const [addingColumnId, setAddingColumnId] = React.useState<string | null>(
    null
  );
  const draggingRef = React.useRef(false);

  React.useEffect(() => {
    if (!draggingRef.current) {
      setColumns(bucketsToColumnMap(buckets));
    }
  }, [buckets]);

  const taskById = React.useMemo(() => {
    const map = new Map<string, ProjectTaskItem>();
    for (const items of Object.values(columns)) {
      for (const task of items) map.set(task.id, task);
    }
    return map;
  }, [columns]);

  const getItemValue = React.useCallback((item: ProjectTaskItem) => item.id, []);

  const canDragTask = React.useCallback(
    (task: ProjectTaskItem) => {
      if (isOwner) return true;
      // Clients can drag their own assigned tasks when grouped by status
      return boardMode === "status" && task.assignee_id === currentUserId;
    },
    [isOwner, boardMode, currentUserId]
  );

  const memberById = React.useMemo(
    () => new Map(members.map((m) => [m.userId, m])),
    [members]
  );

  const handleValueChange = React.useCallback(
    (next: Record<string, ProjectTaskItem[]>) => {
      const normalized: Record<string, ProjectTaskItem[]> = {};
      for (const [colId, list] of Object.entries(next)) {
        const bucket = bucketById.get(colId);
        normalized[colId] = list.map((t, idx) => {
          if (!bucket) return { ...t, position: idx };
          if (boardMode === "status") {
            const st = bucket.value as TaskStatus;
            return {
              ...t,
              status: st,
              position: idx,
              isOverdue: st === "done" ? false : t.isOverdue,
            };
          }
          if (boardMode === "priority") {
            return {
              ...t,
              priority: bucket.value as TaskPriority,
              position: idx,
            };
          }
          if (boardMode === "assignee") {
            const uid = bucket.value;
            const member = uid ? memberById.get(uid) : null;
            return {
              ...t,
              assignee_id: uid,
              assigneeName: member?.fullName ?? (uid ? t.assigneeName : null),
              assigneeAvatarUrl:
                member?.avatarUrl ?? (uid ? t.assigneeAvatarUrl : null),
              position: idx,
            };
          }
          // boardMode === "phase"
          return { ...t, phase: bucket.value, position: idx };
        });
      }
      setColumns(normalized);
    },
    [boardMode, bucketById, memberById]
  );

  const handleValueCommit = React.useCallback(
    async (
      finalValue: Record<string, ProjectTaskItem[]>,
      meta: KanbanCommitMeta<ProjectTaskItem>
    ) => {
      if (meta.kind !== "item") return;

      const affectedColumnIds = new Set<string>([
        meta.activeContainer,
        meta.overContainer,
      ]);

      const updates: TaskReorderUpdate[] = [];
      for (const colId of affectedColumnIds) {
        const bucket = bucketById.get(colId);
        const list = finalValue[colId] ?? [];
        if (!bucket) continue;

        list.forEach((item, index) => {
          if (!isOwner && item.assignee_id !== currentUserId) return;
          const update: TaskReorderUpdate = {
            id: item.id,
            position: index,
          };
          if (boardMode === "status") {
            update.status = bucket.value as TaskStatus;
          } else if (boardMode === "priority") {
            update.priority = bucket.value as TaskPriority;
          } else if (boardMode === "assignee") {
            update.assigneeId = bucket.value;
          } else if (boardMode === "phase") {
            update.phase = bucket.value;
          }
          updates.push(update);
        });
      }

      if (updates.length === 0) return;

      const ok = await onReorder(updates);
      if (!ok) {
        setColumns(meta.previousValue);
      }
    },
    [boardMode, bucketById, isOwner, currentUserId, onReorder]
  );

  const useFourColGrid = buckets.length === 4;

  return (
    <div className="mt-5">
      {groupBy !== boardMode && (
        <p className="mb-3 text-[11px] text-muted-foreground">
          Board columns default to <strong className="font-medium text-foreground">Status</strong> when grouping by{" "}
          {groupBy === "due_date" ? "Due date" : "None"}. Switch Group by to Work group, Priority, or Assignee for dynamic columns.
        </p>
      )}

      <Kanban<ProjectTaskItem>
        key={boardMode}
        value={columns}
        onValueChange={handleValueChange}
        onValueCommit={handleValueCommit}
        getItemValue={getItemValue}
        restoreOnCancel
        onDragStart={() => {
          draggingRef.current = true;
        }}
        onDragEnd={() => {
          draggingRef.current = false;
        }}
        onDragCancel={() => {
          draggingRef.current = false;
        }}
      >
        <KanbanBoard
          className={cn(
            "grid auto-cols-[minmax(272px,1fr)] grid-flow-col gap-3.5 overflow-x-auto pb-2",
            useFourColGrid && "xl:grid-flow-row xl:grid-cols-4 xl:overflow-visible"
          )}
        >
          {buckets.map((bucket) => {
            const items = columns[bucket.id] ?? [];
            const isAdding = addingColumnId === bucket.id;

            return (
              <KanbanColumn
                key={bucket.id}
                value={bucket.id}
                className="flex min-h-[340px] flex-col rounded-xl border border-border/80 bg-surface/50 p-2.5"
              >
                {/* Column Header */}
                <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
                  <div className="flex min-w-0 items-center gap-2">
                    {bucket.avatar ? (
                      <UserAvatar
                        name={bucket.avatar.name}
                        seed={bucket.avatar.seed}
                        avatarUrl={bucket.avatar.avatarUrl}
                        size="xs"
                      />
                    ) : (
                      bucket.dotClass && (
                        <span
                          className={cn(
                            "h-2 w-2 shrink-0 rounded-full",
                            bucket.dotClass
                          )}
                          aria-hidden="true"
                        />
                      )
                    )}
                    <h3 className="truncate text-xs font-semibold tracking-tight text-foreground">
                      {bucket.label}
                    </h3>
                    <span
                      className={cn(
                        "inline-flex min-w-[20px] shrink-0 items-center justify-center rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium",
                        bucket.countClass ?? "bg-muted text-muted-foreground"
                      )}
                    >
                      {items.length}
                    </span>
                  </div>

                  {isOwner && (
                    <button
                      type="button"
                      onClick={() =>
                        setAddingColumnId(isAdding ? null : bucket.id)
                      }
                      aria-label={`Add task to ${bucket.label}`}
                      title={`Add task to ${bucket.label}`}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition hover:bg-background hover:text-foreground cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Inline Column Quick-Add */}
                {isAdding && isOwner && (
                  <div className="mb-2">
                    <InlineColumnComposer
                      columnLabel={bucket.label}
                      onSubmit={(title) =>
                        onQuickAddInGroup(boardMode, bucket.value, title)
                      }
                      onCancel={() => setAddingColumnId(null)}
                    />
                  </div>
                )}

                {/* Droppable Cards List */}
                <KanbanColumnContent
                  value={bucket.id}
                  className="flex-1 gap-2"
                >
                  {items.length === 0 ? (
                    <div className="flex min-h-[96px] flex-1 items-center justify-center rounded-xl border border-dashed border-border/70 px-3 text-center text-[11px] text-muted-foreground/80">
                      {isOwner ? "Drop a task here" : "No tasks"}
                    </div>
                  ) : (
                    items.map((task) => {
                      const draggable = canDragTask(task);
                      return (
                        <KanbanItem
                          key={task.id}
                          value={task.id}
                          className="outline-none"
                        >
                          <KanbanTaskCard
                            task={task}
                            canDrag={draggable}
                            canOpen={isOwner}
                            onOpen={onSelectTask}
                          />
                        </KanbanItem>
                      );
                    })
                  )}
                </KanbanColumnContent>
              </KanbanColumn>
            );
          })}
        </KanbanBoard>

        <KanbanOverlay>
          {({ value, variant }) => {
            if (variant !== "item") return null;
            const task = taskById.get(String(value));
            if (!task) return null;
            return (
              <KanbanTaskCard
                task={task}
                canDrag
                canOpen={false}
                isOverlay
              />
            );
          }}
        </KanbanOverlay>
      </Kanban>
    </div>
  );
}
