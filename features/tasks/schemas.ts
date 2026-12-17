import { z } from "zod";

export const TASK_STATUSES = [
  "todo",
  "in_progress",
  "in_review",
  "done",
] as const;

export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"] as const;

export const DEFAULT_TASK_PHASES = [
  "Planning",
  "Design",
  "Build",
  "Review",
  "Launch",
] as const;

const isoDateField = z
  .string()
  .optional()
  .nullable()
  .transform((v) => (v && v.trim().length > 0 ? v.trim() : null))
  .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), {
    message: "Invalid date format.",
  });

export const taskFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Task title is required.")
      .max(180, "Task title must be 180 characters or fewer."),
    description: z
      .string()
      .trim()
      .max(2000, "Description is too long.")
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    status: z.enum(TASK_STATUSES).default("todo"),
    priority: z.enum(TASK_PRIORITIES).default("medium"),
    phase: z
      .string()
      .trim()
      .max(60, "Phase name must be 60 characters or fewer.")
      .optional()
      .nullable()
      .transform((v) => (v && v.trim().length > 0 ? v.trim() : null)),
    assigneeId: z
      .string()
      .optional()
      .nullable()
      .transform((v) => (v && v.trim().length > 0 ? v.trim() : null))
      .refine((v) => v === null || z.string().uuid().safeParse(v).success, {
        message: "Invalid assignee selected.",
      }),
    startDate: isoDateField,
    dueDate: isoDateField,
  })
  .refine(
    (data) =>
      !data.startDate || !data.dueDate || data.startDate <= data.dueDate,
    {
      message: "Start date must be on or before the due date.",
      path: ["dueDate"],
    }
  );

export type TaskFormInput = z.input<typeof taskFormSchema>;
