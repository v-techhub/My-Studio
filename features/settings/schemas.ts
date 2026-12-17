import { z } from "zod";
import type { UserPreferences } from "@/types/database";

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  defaultTasksView: "timeline",
  defaultTasksGroupBy: "phase",
  weekStartsOn: 0,
  compactMode: false,
  notifications: {
    taskAssigned: true,
    taskStatusChanged: true,
    clientMessages: true,
    fileUploads: true,
    dailyDigest: false,
    soundCues: true,
  },
};

export type ConnectorCategory =
  | "communication"
  | "files_design"
  | "productivity"
  | "billing";

export interface ConnectorFieldSpec {
  key: string;
  label: string;
  placeholder: string;
  type?: "text" | "url" | "email";
  helper?: string;
}

export interface ConnectorDefinition {
  id: string;
  name: string;
  iconId: string;
  category: ConnectorCategory;
  categoryLabel: string;
  description: string;
  fields: ConnectorFieldSpec[];
}

export const CONNECTOR_CATALOG: ConnectorDefinition[] = [
  {
    id: "slack",
    name: "Slack",
    iconId: "Slack",
    category: "communication",
    categoryLabel: "Communication",
    description:
      "Send project updates, client messages, and task status alerts straight to your Slack channels.",
    fields: [
      {
        key: "webhookUrl",
        label: "Incoming Webhook URL",
        placeholder: "https://hooks.slack.com/services/T000/B000/XXXX",
        type: "url",
        helper: "Create an Incoming Webhook in your Slack workspace settings.",
      },
      {
        key: "channel",
        label: "Default Channel",
        placeholder: "#client-updates",
        type: "text",
      },
    ],
  },
  {
    id: "gmail",
    name: "Gmail",
    iconId: "Gmail",
    category: "communication",
    categoryLabel: "Communication",
    description:
      "Sync client invite notifications, reply-to routing, and project digest emails via your studio inbox.",
    fields: [
      {
        key: "replyToEmail",
        label: "Reply-To Address",
        placeholder: "hello@shipdesk.space",
        type: "email",
      },
      {
        key: "labelName",
        label: "Auto-Label Threads",
        placeholder: "ShipDesk / Clients",
        type: "text",
      },
    ],
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    iconId: "WhatsApp",
    category: "communication",
    categoryLabel: "Communication",
    description:
      "Share quick portal invite links and optional milestone pings with clients who live on WhatsApp.",
    fields: [
      {
        key: "businessPhone",
        label: "Studio WhatsApp Number",
        placeholder: "+1 (555) 234-5678",
        type: "text",
      },
    ],
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    iconId: "Google Calendar",
    category: "productivity",
    categoryLabel: "Productivity",
    description:
      "Mirror project deadlines, task milestones, and client review windows onto your Google Calendar.",
    fields: [
      {
        key: "calendarEmail",
        label: "Google Account Email",
        placeholder: "you@gmail.com",
        type: "email",
      },
      {
        key: "calendarName",
        label: "Target Calendar",
        placeholder: "ShipDesk Deadlines",
        type: "text",
      },
    ],
  },
  {
    id: "google-drive",
    name: "Google Drive",
    iconId: "Google Drive",
    category: "files_design",
    categoryLabel: "Files & Design",
    description:
      "Link shared client folders, contracts, and large asset libraries directly inside project workspaces.",
    fields: [
      {
        key: "rootFolderUrl",
        label: "Studio Root Folder URL",
        placeholder: "https://drive.google.com/drive/folders/...",
        type: "url",
      },
    ],
  },
  {
    id: "figma",
    name: "Figma",
    iconId: "Figma",
    category: "files_design",
    categoryLabel: "Files & Design",
    description:
      "Attach live Figma design files and prototypes to project tasks and client review milestones.",
    fields: [
      {
        key: "teamUrl",
        label: "Figma Team or Project URL",
        placeholder: "https://www.figma.com/files/team/...",
        type: "url",
      },
    ],
  },
  {
    id: "loom",
    name: "Loom",
    iconId: "Loom",
    category: "files_design",
    categoryLabel: "Files & Design",
    description:
      "Drop async design walkthroughs and sprint demos alongside deliverables instead of scheduling calls.",
    fields: [
      {
        key: "workspaceUrl",
        label: "Loom Workspace URL",
        placeholder: "https://www.loom.com/looms/videos",
        type: "url",
      },
    ],
  },
  {
    id: "notion",
    name: "Notion",
    iconId: "Notion",
    category: "productivity",
    categoryLabel: "Productivity",
    description:
      "Reference internal SOPs, project briefs, and client wikis from your Notion workspace.",
    fields: [
      {
        key: "workspaceUrl",
        label: "Notion Workspace / Wiki URL",
        placeholder: "https://www.notion.so/your-studio",
        type: "url",
      },
    ],
  },
  {
    id: "stripe",
    name: "Stripe",
    iconId: "Stripe",
    category: "billing",
    categoryLabel: "Billing",
    description:
      "Connect your Stripe billing portal or payment links so clients can settle invoices alongside deliverables.",
    fields: [
      {
        key: "billingPortalUrl",
        label: "Stripe Customer Portal or Payment Link",
        placeholder: "https://billing.stripe.com/p/login/...",
        type: "url",
      },
      {
        key: "currency",
        label: "Default Currency",
        placeholder: "USD",
        type: "text",
      },
    ],
  },
];

export const generalSettingsSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .max(120, "Name must be 120 characters or fewer."),
  studioName: z
    .string()
    .trim()
    .min(1, "Studio name is required.")
    .max(120, "Studio name must be 120 characters or fewer."),
  discipline: z
    .string()
    .trim()
    .max(80)
    .optional()
    .nullable()
    .transform((v) => (v && v.trim().length > 0 ? v.trim() : null)),
  clientVolume: z
    .string()
    .trim()
    .max(40)
    .optional()
    .nullable()
    .transform((v) => (v && v.trim().length > 0 ? v.trim() : null)),
  avatarUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .transform((v) => (v && v.trim().length > 0 ? v.trim() : null))
    .refine(
      (v) =>
        v === null ||
        /^https?:\/\/.+/i.test(v) ||
        /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(v),
      { message: "Avatar must be a valid image URL." }
    ),
});

export const preferencesUpdateSchema = z.object({
  accentColor: z.enum(["blue", "charcoal", "emerald", "indigo"]).optional(),
  preferences: z
    .object({
      defaultTasksView: z.enum(["timeline", "board", "list"]).optional(),
      defaultTasksGroupBy: z
        .enum(["phase", "status", "priority", "assignee", "due_date", "none"])
        .optional(),
      weekStartsOn: z.union([z.literal(0), z.literal(1)]).optional(),
      compactMode: z.boolean().optional(),
      notifications: z
        .object({
          taskAssigned: z.boolean().optional(),
          taskStatusChanged: z.boolean().optional(),
          clientMessages: z.boolean().optional(),
          fileUploads: z.boolean().optional(),
          dailyDigest: z.boolean().optional(),
          soundCues: z.boolean().optional(),
        })
        .optional(),
    })
    .optional(),
});

export const connectorUpdateSchema = z.object({
  connectorId: z.string().min(1).max(60),
  enabled: z.boolean(),
  config: z.record(z.string(), z.string().max(500)).default({}),
});

export type GeneralSettingsInput = z.input<typeof generalSettingsSchema>;
export type PreferencesUpdateInput = z.input<typeof preferencesUpdateSchema>;
export type ConnectorUpdateInput = z.input<typeof connectorUpdateSchema>;

export function mergeUserPreferences(
  raw?: Partial<UserPreferences> | null
): UserPreferences {
  return {
    defaultTasksView:
      raw?.defaultTasksView ?? DEFAULT_USER_PREFERENCES.defaultTasksView,
    defaultTasksGroupBy:
      raw?.defaultTasksGroupBy ?? DEFAULT_USER_PREFERENCES.defaultTasksGroupBy,
    weekStartsOn: raw?.weekStartsOn ?? DEFAULT_USER_PREFERENCES.weekStartsOn,
    compactMode: raw?.compactMode ?? DEFAULT_USER_PREFERENCES.compactMode,
    notifications: {
      ...DEFAULT_USER_PREFERENCES.notifications,
      ...(raw?.notifications ?? {}),
    },
  };
}
