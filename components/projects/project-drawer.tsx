"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  createProjectAction,
  updateProjectAction,
} from "@/features/projects/actions";
import { projectFormSchema } from "@/features/projects/schemas";
import { resolveAccent } from "@/lib/accent";
import type { ClientOption } from "@/lib/dal/projects";
import type { ProjectStatus } from "@/types/database";
import { cn } from "@/lib/utils";

export interface EditableProject {
  id: string;
  name: string;
  description: string | null;
  client_id: string | null;
  status: ProjectStatus;
  due_date: string | null;
}

function ProjectDrawerForm({
  project,
  defaultClientId,
  clients,
  accentColor,
  onClose,
}: {
  project?: EditableProject | null;
  defaultClientId?: string | null;
  clients: ClientOption[];
  accentColor?: string | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const palette = resolveAccent(accentColor);
  const isEditing = Boolean(project);

  const [name, setName] = React.useState(project?.name ?? "");
  const [description, setDescription] = React.useState(
    project?.description ?? ""
  );
  const [clientId, setClientId] = React.useState(
    project?.client_id ?? defaultClientId ?? ""
  );
  const [status, setStatus] = React.useState<ProjectStatus>(
    project?.status ?? "active"
  );
  const [dueDate, setDueDate] = React.useState(project?.due_date ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const payload = {
      name,
      description,
      clientId,
      status,
      dueDate,
    };

    const parsed = projectFormSchema.safeParse(payload);
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Please check project details."
      );
      return;
    }

    setPending(true);
    const result =
      isEditing && project
        ? await updateProjectAction(project.id, payload)
        : await createProjectAction(payload);
    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onClose();
    if (!isEditing && result.id) {
      router.push(`/projects/${result.id}`);
    } else {
      router.refresh();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-1 flex-col justify-between overflow-y-auto"
    >
      <div className="space-y-4 px-6 py-5">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/8 px-3.5 py-2.5 text-xs text-rose-500"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="project-name"
            className="block text-[10.5px] font-semibold tracking-wider uppercase text-muted-foreground"
          >
            Project Name *
          </label>
          <input
            id="project-name"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Northstar Website Redesign"
            className="h-10 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="project-client"
            className="block text-[10.5px] font-semibold tracking-wider uppercase text-muted-foreground"
          >
            Client
          </label>
          <select
            id="project-client"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
          >
            <option value="">No client linked yet</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.company ? ` (${c.company})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="project-status"
              className="block text-[10.5px] font-semibold tracking-wider uppercase text-muted-foreground"
            >
              Status
            </label>
            <select
              id="project-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
            >
              <option value="active">Active</option>
              <option value="on_hold">On Hold</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="project-due"
              className="block text-[10.5px] font-semibold tracking-wider uppercase text-muted-foreground"
            >
              Target Deadline
            </label>
            <input
              id="project-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="project-description"
            className="block text-[10.5px] font-semibold tracking-wider uppercase text-muted-foreground"
          >
            Project Scope / Brief
          </label>
          <textarea
            id="project-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Outline deliverables, key milestones, and goals shared with your client..."
            className="w-full resize-none rounded-lg border border-border bg-card p-3.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-border bg-surface/50 px-6 py-4">
        <button
          type="button"
          onClick={onClose}
          disabled={pending}
          className="h-9 rounded-lg border border-border bg-background px-4 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-medium shadow-xs transition disabled:opacity-60 cursor-pointer",
            palette.bg,
            palette.bgHover
          )}
        >
          {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>
            {pending
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Workspace"}
          </span>
        </button>
      </div>
    </form>
  );
}

export function ProjectDrawer({
  open,
  onOpenChange,
  project,
  defaultClientId,
  clients,
  accentColor,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project?: EditableProject | null;
  defaultClientId?: string | null;
  clients: ClientOption[];
  accentColor?: string | null;
}) {
  const isEditing = Boolean(project);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col border-l border-border bg-background p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border px-6 py-5 text-left">
          <SheetTitle className="text-base font-semibold tracking-tight text-foreground">
            {isEditing ? "Edit Project" : "New Project Workspace"}
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            {isEditing
              ? "Update this project's scope, status, or target deadline."
              : "Create a dedicated workspace for messaging, tasks, and private files."}
          </SheetDescription>
        </SheetHeader>

        {open && (
          <ProjectDrawerForm
            key={project?.id ?? `new-${defaultClientId ?? "none"}`}
            project={project}
            defaultClientId={defaultClientId}
            clients={clients}
            accentColor={accentColor}
            onClose={() => onOpenChange(false)}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}
