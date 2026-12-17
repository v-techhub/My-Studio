"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  AlignLeft,
  CalendarDays,
  ChevronDown,
  Circle,
  Flag,
  FolderOpen,
  Plus,
  Tag,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LoadingState } from "@/components/ui/thinking-orb";
import { UserAvatar, UserAvatarGroup } from "@/components/ui/user-avatar";
import {
  detectReferenceTrigger,
  ReferenceAutocompletePopover,
  type ReferenceTrigger,
} from "@/components/ui/reference-popover";
import { RichReferenceText } from "@/components/ui/rich-reference-text";
import {
  createTaskAction,
  deleteTaskAction,
  updateTaskAction,
} from "@/features/tasks/actions";
import { DEFAULT_TASK_PHASES } from "@/features/tasks/schemas";
import type { ProjectFileItem } from "@/lib/dal/files";
import type { ProjectMemberProfile } from "@/lib/dal/projects";
import type { ProjectTaskItem } from "@/lib/dal/tasks";
import type { TaskPriority, TaskStatus } from "@/types/database";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS: Array<{
  value: TaskStatus;
  label: string;
  dot: string;
}> = [
  { value: "todo", label: "To Do", dot: "bg-zinc-400" },
  { value: "in_progress", label: "In Progress", dot: "bg-blue-500" },
  { value: "in_review", label: "In Review", dot: "bg-amber-500" },
  { value: "done", label: "Done", dot: "bg-emerald-500" },
];

const PRIORITY_OPTIONS: Array<{
  value: TaskPriority;
  label: string;
  dot: string;
  textClass: string;
}> = [
  { value: "low", label: "Low", dot: "bg-zinc-400", textClass: "" },
  { value: "medium", label: "Medium", dot: "bg-amber-500", textClass: "" },
  {
    value: "high",
    label: "High",
    dot: "bg-orange-500",
    textClass: "text-orange-500",
  },
  {
    value: "urgent",
    label: "Urgent",
    dot: "bg-red-500",
    textClass: "text-red-500",
  },
];

function PropertyRow({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[116px_minmax(0,1fr)] items-start gap-3 sm:grid-cols-[132px_minmax(0,1fr)]">
      <div className="flex h-9 items-center gap-2 text-xs text-muted-foreground">
        <span className="shrink-0 opacity-80">{icon}</span>
        <span className="truncate">{label}</span>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function MentionTextarea({
  id,
  projectId,
  value,
  onChange,
  members,
  files = [],
  disabled,
  placeholder,
  rows = 3,
}: {
  id?: string;
  projectId: string;
  value: string;
  onChange: (next: string) => void;
  members: ProjectMemberProfile[];
  files?: ProjectFileItem[];
  disabled?: boolean;
  placeholder?: string;
  rows?: number;
}) {
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const [trigger, setTrigger] = React.useState<ReferenceTrigger>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);

  const matches = React.useMemo(() => {
    if (!trigger) return [];
    const q = trigger.query.toLowerCase();
    if (trigger.kind === "mention") {
      return members.filter(
        (m) =>
          m.fullName.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q)
      );
    }
    return files.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.uploaderName.toLowerCase().includes(q)
    );
  }, [trigger, members, files]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = e.target.value;
    const caret = e.target.selectionStart ?? next.length;
    onChange(next);

    const detected = detectReferenceTrigger(next, caret);
    setTrigger(detected);
    setActiveIndex(0);
  };

  const insertToken = (token: string) => {
    const el = textareaRef.current;
    const caret = el?.selectionStart ?? value.length;
    if (!trigger) return;

    const next = `${value.slice(0, trigger.start)}${token} ${value.slice(caret)}`;
    onChange(next);
    setTrigger(null);
    setActiveIndex(0);

    requestAnimationFrame(() => {
      if (!el) return;
      const pos = trigger.start + token.length + 1;
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  };

  const handleSelectMember = (member: ProjectMemberProfile) => {
    const handle = member.fullName.trim() || member.email.split("@")[0];
    insertToken(`@${handle}`);
  };

  const handleSelectFile = (file: ProjectFileItem) => {
    insertToken(`#${file.name}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!trigger || matches.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % matches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + matches.length) % matches.length);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      const item = matches[activeIndex] ?? matches[0];
      if (trigger.kind === "mention") {
        handleSelectMember(item as ProjectMemberProfile);
      } else {
        handleSelectFile(item as ProjectFileItem);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setTrigger(null);
    }
  };

  const hasReferences = /[@#]\S/.test(value);

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        id={id}
        rows={rows}
        value={value}
        disabled={disabled}
        onChange={handleTextChange}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          setTimeout(() => setTrigger(null), 130);
        }}
        placeholder={placeholder}
        className="w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-xs leading-relaxed text-foreground placeholder:text-muted-foreground transition focus:border-foreground/40 focus:ring-2 focus:ring-foreground/8 focus:outline-none disabled:opacity-50"
      />
      <ReferenceAutocompletePopover
        trigger={trigger}
        members={members}
        files={files}
        activeIndex={activeIndex}
        onSelectMember={handleSelectMember}
        onSelectFile={handleSelectFile}
        placement="bottom"
      />
      {hasReferences && (
        <div className="mt-1.5 rounded-lg border border-border/60 bg-surface/50 px-2.5 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
          <RichReferenceText
            text={value}
            projectId={projectId}
            members={members}
            files={files}
          />
        </div>
      )}
    </div>
  );
}

function ProjectTeamAvatars({ members }: { members: ProjectMemberProfile[] }) {
  if (members.length === 0) return null;

  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-[11px] text-muted-foreground sm:inline">
        Project team
      </span>
      <UserAvatarGroup
        people={members.map((m) => ({
          id: m.userId,
          name: m.fullName,
          avatarUrl: m.avatarUrl,
          subtitle: m.role === "owner" ? "Owner" : "Client",
        }))}
        max={3}
        size="sm"
      />
    </div>
  );
}

function TaskModalForm({
  projectId,
  task,
  members,
  files = [],
  phaseOptions,
  onClose,
}: {
  projectId: string;
  task: ProjectTaskItem | null;
  members: ProjectMemberProfile[];
  files?: ProjectFileItem[];
  phaseOptions: string[];
  onClose: () => void;
}) {
  const router = useRouter();
  const isEditing = Boolean(task);

  const [title, setTitle] = React.useState(task?.title ?? "");
  const [description, setDescription] = React.useState(task?.description ?? "");
  const [status, setStatus] = React.useState<TaskStatus>(
    task?.status ?? "todo"
  );
  const [priority, setPriority] = React.useState<TaskPriority>(
    task?.priority ?? "medium"
  );
  const [phase, setPhase] = React.useState(task?.phase ?? "");
  const [assigneeId, setAssigneeId] = React.useState(task?.assignee_id ?? "");
  const [startDate, setStartDate] = React.useState(task?.start_date ?? "");
  const [dueDate, setDueDate] = React.useState(task?.due_date ?? "");
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [discardPrompt, setDiscardPrompt] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const initialSnapshot = React.useRef(
    JSON.stringify({
      title: task?.title ?? "",
      description: task?.description ?? "",
      status: task?.status ?? "todo",
      priority: task?.priority ?? "medium",
      phase: task?.phase ?? "",
      assigneeId: task?.assignee_id ?? "",
      startDate: task?.start_date ?? "",
      dueDate: task?.due_date ?? "",
    })
  );

  const isDirty =
    JSON.stringify({
      title,
      description,
      status,
      priority,
      phase,
      assigneeId,
      startDate,
      dueDate,
    }) !== initialSnapshot.current;

  const requestClose = React.useCallback(() => {
    if (saving || deleting) return;
    if (isDirty) {
      setDiscardPrompt(true);
    } else {
      onClose();
    }
  }, [saving, deleting, isDirty, onClose]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      title,
      description,
      status,
      priority,
      phase: phase || null,
      assigneeId: assigneeId || null,
      startDate: startDate || null,
      dueDate: dueDate || null,
    };

    const res = task
      ? await updateTaskAction(projectId, task.id, payload)
      : await createTaskAction(projectId, payload);

    setSaving(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    onClose();
    router.refresh();
  };

  const handleDelete = async () => {
    if (!task) return;
    setError(null);
    setDeleting(true);
    const res = await deleteTaskAction(projectId, task.id);
    setDeleting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    onClose();
    router.refresh();
  };

  const selectedStatus =
    STATUS_OPTIONS.find((s) => s.value === status) ?? STATUS_OPTIONS[0];
  const selectedPriority =
    PRIORITY_OPTIONS.find((p) => p.value === priority) ?? PRIORITY_OPTIONS[1];
  const selectedAssignee = members.find((m) => m.userId === assigneeId) ?? null;
  const phaseValue = phase.trim() || "__none__";
  const allPhaseChoices = React.useMemo(() => {
    const set = new Set<string>(phaseOptions);
    if (phase.trim()) set.add(phase.trim());
    return Array.from(set);
  }, [phaseOptions, phase]);

  return (
    <form
      onSubmit={handleSubmit}
      className="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      {/* Modal Header */}
      <header className="flex items-center justify-between gap-3 px-6 pt-5 pb-3">
        <div>
          <DialogTitle className="text-[15px] font-semibold tracking-tight text-foreground">
            {isEditing ? "Edit task" : "Create task"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {isEditing
              ? "Update task details, status, assignee, and schedule."
              : "Create a new task for this project workspace."}
          </DialogDescription>
        </div>

        <button
          type="button"
          onClick={requestClose}
          disabled={saving || deleting}
          aria-label="Close modal"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition hover:bg-surface hover:text-foreground disabled:opacity-50 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      {/* Scrollable Body */}
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4">
        {/* Work group context breadcrumb */}
        <div className="mb-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <FolderOpen className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {phase.trim() || "Tasks without a group"}
          </span>
        </div>

        {/* Task Name */}
        <div className="space-y-1.5">
          <label
            htmlFor="task-modal-title"
            className="block text-[11px] font-medium text-muted-foreground"
          >
            Task name
          </label>
          <input
            id="task-modal-title"
            type="text"
            required
            autoFocus
            maxLength={180}
            value={title}
            disabled={saving || deleting}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition focus:border-foreground/50 focus:ring-2 focus:ring-foreground/10 focus:outline-none disabled:opacity-50"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Structured Property Rows */}
        <div className="mt-4 space-y-3">
          {/* Status */}
          <PropertyRow label="Status" icon={<Circle className="h-3.5 w-3.5" />}>
            <Select
              value={status}
              disabled={saving || deleting}
              onValueChange={(v) => setStatus(v as TaskStatus)}
            >
              <SelectTrigger className="h-9 w-full bg-background text-xs">
                <SelectValue>
                  <span className="inline-flex items-center gap-2">
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        selectedStatus.dot
                      )}
                    />
                    {selectedStatus.label}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <span className="inline-flex items-center gap-2 text-xs">
                      <span className={cn("h-2 w-2 rounded-full", opt.dot)} />
                      {opt.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </PropertyRow>

          {/* Due date */}
          <PropertyRow
            label="Due date"
            icon={<CalendarDays className="h-3.5 w-3.5" />}
          >
            <input
              aria-label="Due date"
              type="date"
              value={dueDate}
              min={startDate || undefined}
              disabled={saving || deleting}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs text-foreground shadow-xs transition focus:border-foreground/40 focus:ring-2 focus:ring-foreground/8 focus:outline-none disabled:opacity-50"
            />
          </PropertyRow>

          {/* Assignee */}
          <PropertyRow
            label="Assignee"
            icon={<UserRound className="h-3.5 w-3.5" />}
          >
            <div className="flex items-center gap-2.5">
              <Select
                value={assigneeId || "__unassigned__"}
                disabled={saving || deleting}
                onValueChange={(v) =>
                  setAssigneeId(v === "__unassigned__" ? "" : v)
                }
              >
                <SelectTrigger className="h-9 w-52 bg-background text-xs">
                  <SelectValue>
                    {selectedAssignee ? (
                      <span className="inline-flex items-center gap-2">
                        <UserAvatar
                          name={selectedAssignee.fullName}
                          seed={selectedAssignee.userId}
                          avatarUrl={selectedAssignee.avatarUrl}
                          size="xs"
                        />
                        <span className="truncate">
                          {selectedAssignee.fullName}
                        </span>
                      </span>
                    ) : (
                      "Add assignee"
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__unassigned__">
                    <span className="text-xs text-muted-foreground">
                      Unassigned
                    </span>
                  </SelectItem>
                  {members.map((m) => (
                    <SelectItem key={m.userId} value={m.userId}>
                      <span className="inline-flex items-center gap-2 text-xs">
                        <UserAvatar
                          name={m.fullName}
                          seed={m.userId}
                          avatarUrl={m.avatarUrl}
                          size="xs"
                        />
                        <span>
                          {m.fullName}{" "}
                          <span className="text-muted-foreground">
                            ({m.role === "owner" ? "Owner" : "Client"})
                          </span>
                        </span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!selectedAssignee && (
                <span className="text-[11px] text-muted-foreground">
                  Unassigned
                </span>
              )}
            </div>
          </PropertyRow>

          {/* Work group / Phase */}
          <PropertyRow
            label="Work group"
            icon={<Tag className="h-3.5 w-3.5" />}
          >
            <Select
              value={phaseValue}
              disabled={saving || deleting}
              onValueChange={(v) => setPhase(v === "__none__" ? "" : v)}
            >
              <SelectTrigger className="h-8 w-fit min-w-[110px] border-border/80 bg-surface px-2.5 text-xs shadow-none">
                <SelectValue>{phase.trim() || "No group"}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">
                  <span className="text-xs text-muted-foreground">
                    No group
                  </span>
                </SelectItem>
                {allPhaseChoices.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    <span className="text-xs">{opt}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </PropertyRow>

          {/* Priority */}
          <PropertyRow label="Priority" icon={<Flag className="h-3.5 w-3.5" />}>
            <Select
              value={priority}
              disabled={saving || deleting}
              onValueChange={(v) => setPriority(v as TaskPriority)}
            >
              <SelectTrigger className="h-9 w-full bg-background text-xs">
                <SelectValue>
                  <span
                    className={cn(
                      "inline-flex items-center gap-2",
                      selectedPriority.textClass
                    )}
                  >
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        selectedPriority.dot
                      )}
                    />
                    {selectedPriority.label}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PRIORITY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <span
                      className={cn(
                        "inline-flex items-center gap-2 text-xs",
                        opt.textClass
                      )}
                    >
                      <span className={cn("h-2 w-2 rounded-full", opt.dot)} />
                      {opt.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </PropertyRow>

          {/* Description with @mention and #file reference support */}
          <PropertyRow
            label="Description"
            icon={<AlignLeft className="h-3.5 w-3.5" />}
          >
            <MentionTextarea
              id="task-modal-description"
              projectId={projectId}
              rows={3}
              value={description}
              disabled={saving || deleting}
              members={members}
              files={files}
              onChange={setDescription}
              placeholder="Add context, type @ to mention someone, or # to reference a file."
            />
          </PropertyRow>
        </div>

        {/* Collapsible + More properties */}
        <details
          className="group mt-5 border-t border-border pt-3"
          open={Boolean(startDate)}
        >
          <summary className="flex list-none items-center gap-1.5 py-1 text-xs font-medium text-muted-foreground transition hover:text-foreground cursor-pointer select-none [&::-webkit-details-marker]:hidden">
            <Plus className="h-3.5 w-3.5" />
            <span>More properties</span>
            <ChevronDown className="ml-auto h-3.5 w-3.5 transition-transform duration-200 group-open:rotate-180" />
          </summary>

          <div className="mt-3 grid grid-cols-1 gap-3 pb-1 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="task-modal-start-date"
                className="block text-[11px] font-medium text-muted-foreground"
              >
                Start date
              </label>
              <input
                id="task-modal-start-date"
                type="date"
                value={startDate}
                max={dueDate || undefined}
                disabled={saving || deleting}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs text-foreground shadow-xs transition focus:border-foreground/40 focus:ring-2 focus:ring-foreground/8 focus:outline-none disabled:opacity-50"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="task-modal-custom-phase"
                className="block text-[11px] font-medium text-muted-foreground"
              >
                Custom work group
              </label>
              <input
                id="task-modal-custom-phase"
                type="text"
                maxLength={60}
                value={phase}
                disabled={saving || deleting}
                onChange={(e) => setPhase(e.target.value)}
                placeholder="e.g. Planning, Design, Build"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground shadow-xs transition focus:border-foreground/40 focus:ring-2 focus:ring-foreground/8 focus:outline-none disabled:opacity-50"
              />
            </div>
          </div>
        </details>

        {/* Unsaved changes guard */}
        {discardPrompt && (
          <section
            role="alert"
            className="mt-4 grid grid-cols-[32px_minmax(0,1fr)] gap-x-3 gap-y-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5"
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-500"
            >
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div>
              <strong className="block text-xs font-semibold text-foreground">
                Discard unsaved changes?
              </strong>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                Your edits haven&apos;t been saved. Keep editing, or discard
                them to close this task.
              </p>
            </div>
            <div className="col-start-2 flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                autoFocus
                onClick={() => setDiscardPrompt(false)}
                className="inline-flex h-8 items-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 items-center rounded-lg bg-red-500/15 px-3 text-xs font-medium text-red-500 transition hover:bg-red-500/25 cursor-pointer"
              >
                Discard changes
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Footer */}
      {!discardPrompt && (
        <footer className="flex items-center justify-between gap-3 border-t border-border bg-card px-6 py-4">
          <div className="flex items-center gap-3">
            <ProjectTeamAvatars members={members} />
            {isEditing && (
              <button
                type="button"
                disabled={deleting || saving}
                onClick={handleDelete}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-red-500 transition hover:bg-red-500/10 disabled:opacity-50 cursor-pointer"
              >
                {deleting ? (
                  <LoadingState>Deleting…</LoadingState>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving || deleting}
              onClick={requestClose}
              className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3.5 text-xs font-medium text-foreground transition hover:bg-surface disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || deleting || !title.trim()}
              className="inline-flex h-9 min-w-[74px] items-center justify-center rounded-lg bg-foreground px-4 text-xs font-medium text-background shadow-xs transition hover:opacity-90 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {saving ? <LoadingState>Saving…</LoadingState> : "Save"}
            </button>
          </div>
        </footer>
      )}
    </form>
  );
}

export function TaskModal({
  open,
  onOpenChange,
  projectId,
  task,
  members,
  files = [],
  phaseOptions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  task: ProjectTaskItem | null;
  members: ProjectMemberProfile[];
  files?: ProjectFileItem[];
  phaseOptions?: string[];
  accentColor?: string | null;
}) {
  const mergedPhases = React.useMemo(() => {
    const set = new Set<string>(DEFAULT_TASK_PHASES);
    for (const p of phaseOptions ?? []) {
      if (p.trim()) set.add(p.trim());
    }
    return Array.from(set);
  }, [phaseOptions]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onInteractOutside={(e) => {
          // Keep clicks on Select portals or accidental backdrop clicks safe
          const target = e.target as HTMLElement | null;
          if (target?.closest("[data-slot='select-content']")) {
            e.preventDefault();
          }
        }}
      >
        <TaskModalForm
          key={task?.id ?? (open ? "new-open" : "new-closed")}
          projectId={projectId}
          task={task}
          members={members}
          files={files}
          phaseOptions={mergedPhases}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

/** Backwards-compatible alias so existing imports keep working seamlessly. */
export const TaskDrawer = TaskModal;
