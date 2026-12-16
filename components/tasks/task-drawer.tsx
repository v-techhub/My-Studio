"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, AlertCircle } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  createTaskAction,
  deleteTaskAction,
  updateTaskAction,
} from "@/features/tasks/actions";
import { resolveAccent } from "@/lib/accent";
import type { ProjectMemberProfile } from "@/lib/dal/projects";
import type { ProjectTaskItem } from "@/lib/dal/tasks";
import type { TaskPriority, TaskStatus } from "@/types/database";
import { cn } from "@/lib/utils";

function TaskDrawerForm({
  projectId,
  task,
  members,
  accentColor,
  onClose,
}: {
  projectId: string;
  task: ProjectTaskItem | null;
  members: ProjectMemberProfile[];
  accentColor?: string | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const palette = resolveAccent(accentColor);
  const isEditing = Boolean(task);

  const [title, setTitle] = React.useState(task?.title ?? "");
  const [description, setDescription] = React.useState(task?.description ?? "");
  const [status, setStatus] = React.useState<TaskStatus>(
    task?.status ?? "todo"
  );
  const [priority, setPriority] = React.useState<TaskPriority>(
    task?.priority ?? "medium"
  );
  const [assigneeId, setAssigneeId] = React.useState(task?.assignee_id ?? "");
  const [dueDate, setDueDate] = React.useState(task?.due_date ?? "");
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      title,
      description,
      status,
      priority,
      assigneeId: assigneeId || null,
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

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-1 flex-col justify-between gap-6 px-6 pb-6"
    >
      <div className="space-y-4">
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-500">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="task-title"
            className="block font-mono text-[10.5px] font-medium tracking-wider uppercase text-muted-foreground"
          >
            Task Title *
          </label>
          <input
            id="task-title"
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Review homepage wireframe"
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition focus:border-foreground/40 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="task-status"
              className="block font-mono text-[10.5px] font-medium tracking-wider uppercase text-muted-foreground"
            >
              Status
            </label>
            <select
              id="task-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground transition focus:border-foreground/40 focus:outline-none"
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="in_review">In Review</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="task-priority"
              className="block font-mono text-[10.5px] font-medium tracking-wider uppercase text-muted-foreground"
            >
              Priority
            </label>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground transition focus:border-foreground/40 focus:outline-none"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="task-assignee"
              className="block font-mono text-[10.5px] font-medium tracking-wider uppercase text-muted-foreground"
            >
              Assignee
            </label>
            <select
              id="task-assignee"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground transition focus:border-foreground/40 focus:outline-none"
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.fullName} ({m.role === "owner" ? "Owner" : "Client"})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="task-due-date"
              className="block font-mono text-[10.5px] font-medium tracking-wider uppercase text-muted-foreground"
            >
              Due Date
            </label>
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground transition focus:border-foreground/40 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="task-description"
            className="block font-mono text-[10.5px] font-medium tracking-wider uppercase text-muted-foreground"
          >
            Notes / Acceptance Criteria
          </label>
          <textarea
            id="task-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add context, links, or deliverables for this task..."
            className="w-full resize-none rounded-lg border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground transition focus:border-foreground/40 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
        {isEditing ? (
          <button
            type="button"
            disabled={deleting || saving}
            onClick={handleDelete}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-red-500 transition hover:bg-red-500/10 disabled:opacity-50 cursor-pointer"
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            Delete
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || deleting || !title.trim()}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-medium shadow-xs transition disabled:opacity-50 cursor-pointer",
              palette.bg,
              palette.bgHover
            )}
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {isEditing ? "Save Changes" : "Create Task"}
          </button>
        </div>
      </div>
    </form>
  );
}

export function TaskDrawer({
  open,
  onOpenChange,
  projectId,
  task,
  members,
  accentColor,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  task: ProjectTaskItem | null;
  members: ProjectMemberProfile[];
  accentColor?: string | null;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col overflow-y-auto p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="text-base font-semibold tracking-tight">
            {task ? "Edit Task" : "New Task"}
          </SheetTitle>
          <SheetDescription className="text-xs">
            {task
              ? "Update deliverables, priority, assignee, or deadline."
              : "Assign a deliverable to yourself or your client."}
          </SheetDescription>
        </SheetHeader>

        <TaskDrawerForm
          key={task?.id ?? (open ? "new-open" : "new-closed")}
          projectId={projectId}
          task={task}
          members={members}
          accentColor={accentColor}
          onClose={() => onOpenChange(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
