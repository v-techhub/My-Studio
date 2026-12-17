import { createClient } from "@/lib/supabase/server";
import { getSiteUrl, getSupabaseEnv } from "@/lib/supabase/env";
import { mergeUserPreferences } from "@/features/settings/schemas";
import type {
  TaskPriority,
  TaskStatus,
  UserNotificationPreferences,
  UserPreferences,
} from "@/types/database";
import { sendEmail, type SendEmailResult } from "./resend";
import {
  renderClientInvitationEmail,
  renderFileUploadedEmail,
  renderNewMessageEmail,
  renderTaskAssignedEmail,
  renderTaskStatusEmail,
  renderTestNotificationEmail,
  renderWelcomeEmail,
} from "./templates";

const MESSAGE_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes per project/recipient
const messageCooldownCache = new Map<string, number>();

interface RecipientRow {
  userId: string;
  email: string;
  fullName: string;
  notifications: UserNotificationPreferences;
}

function resolveBaseUrl(): string {
  return getSiteUrl().replace(/\/+$/, "");
}

async function getProjectNotificationContext(projectId: string): Promise<{
  projectName: string;
  members: RecipientRow[];
} | null> {
  if (!getSupabaseEnv().isConfigured) return null;
  const supabase = await createClient();

  const [projectRes, membersRes] = await Promise.all([
    supabase
      .from("projects")
      .select("name")
      .eq("id", projectId)
      .maybeSingle<{ name: string }>(),
    supabase
      .from("project_members")
      .select("user_id, profile:profiles(email, full_name, preferences)")
      .eq("project_id", projectId)
      .returns<
        Array<{
          user_id: string;
          profile: {
            email: string;
            full_name: string | null;
            preferences?: Partial<UserPreferences> | null;
          } | null;
        }>
      >(),
  ]);

  let memberRows = membersRes.data;

  // Fallback if preferences column migration has not been applied yet
  if (membersRes.error?.code === "42703") {
    const legacy = await supabase
      .from("project_members")
      .select("user_id, profile:profiles(email, full_name)")
      .eq("project_id", projectId)
      .returns<
        Array<{
          user_id: string;
          profile: { email: string; full_name: string | null } | null;
        }>
      >();
    memberRows = legacy.data;
  }

  if (!projectRes.data) return null;

  const members: RecipientRow[] = [];
  for (const row of memberRows ?? []) {
    const email = row.profile?.email?.trim();
    if (!email) continue;
    const prefs = mergeUserPreferences(row.profile?.preferences);
    members.push({
      userId: row.user_id,
      email,
      fullName:
        row.profile?.full_name?.trim() || email.split("@")[0] || "Member",
      notifications: prefs.notifications,
    });
  }

  return {
    projectName: projectRes.data.name,
    members,
  };
}

export async function notifyWelcomeUser({
  email,
  fullName,
  studioName,
}: {
  email: string;
  fullName: string;
  studioName: string;
}): Promise<SendEmailResult> {
  const baseUrl = resolveBaseUrl();
  const firstName =
    fullName.trim().split(/\s+/)[0] || email.split("@")[0] || "there";
  const rendered = renderWelcomeEmail({
    firstName,
    studioName,
    dashboardUrl: `${baseUrl}/dashboard`,
    settingsUrl: `${baseUrl}/settings?tab=notifications`,
  });
  return sendEmail({ to: email, ...rendered });
}

export async function notifyClientInvitation({
  email,
  inviterName,
  projectId,
  inviteUrl,
}: {
  email: string;
  inviterName: string;
  projectId: string;
  inviteUrl: string;
}): Promise<SendEmailResult> {
  const supabase = await createClient();
  const { data: project } = await supabase
    .from("projects")
    .select("name")
    .eq("id", projectId)
    .maybeSingle<{ name: string }>();

  const rendered = renderClientInvitationEmail({
    inviterName,
    projectName: project?.name ?? "a ShipDesk project",
    inviteUrl,
  });
  return sendEmail({ to: email, ...rendered });
}

export async function notifyTaskAssigned({
  projectId,
  actorId,
  assigneeId,
  taskTitle,
  priority,
  dueDate,
}: {
  projectId: string;
  actorId: string;
  assigneeId: string;
  taskTitle: string;
  priority: TaskPriority;
  dueDate: string | null;
}): Promise<void> {
  if (!assigneeId || assigneeId === actorId) return;

  const ctx = await getProjectNotificationContext(projectId);
  if (!ctx) return;

  const recipient = ctx.members.find((m) => m.userId === assigneeId);
  if (!recipient || !recipient.notifications.taskAssigned) return;

  const actor = ctx.members.find((m) => m.userId === actorId);
  const baseUrl = resolveBaseUrl();
  const rendered = renderTaskAssignedEmail({
    assignerName: actor?.fullName ?? "A teammate",
    projectName: ctx.projectName,
    taskTitle,
    priority,
    dueDate,
    taskUrl: `${baseUrl}/projects/${projectId}/tasks`,
    settingsUrl: `${baseUrl}/settings?tab=notifications`,
  });

  await sendEmail({ to: recipient.email, ...rendered });
}

export async function notifyTaskStatusChanged({
  projectId,
  actorId,
  taskTitle,
  status,
}: {
  projectId: string;
  actorId: string;
  taskTitle: string;
  status: TaskStatus;
}): Promise<void> {
  if (status !== "in_review" && status !== "done") return;

  const ctx = await getProjectNotificationContext(projectId);
  if (!ctx) return;

  const actor = ctx.members.find((m) => m.userId === actorId);
  const recipients = ctx.members.filter(
    (m) => m.userId !== actorId && m.notifications.taskStatusChanged
  );
  if (recipients.length === 0) return;

  const baseUrl = resolveBaseUrl();
  const statusLabel = status === "done" ? "Done" : "In Review";
  const rendered = renderTaskStatusEmail({
    actorName: actor?.fullName ?? "A project member",
    projectName: ctx.projectName,
    taskTitle,
    statusLabel,
    isDone: status === "done",
    taskUrl: `${baseUrl}/projects/${projectId}/tasks`,
    settingsUrl: `${baseUrl}/settings?tab=notifications`,
  });

  await Promise.allSettled(
    recipients.map((r) => sendEmail({ to: r.email, ...rendered }))
  );
}

export async function notifyNewProjectMessage({
  projectId,
  senderId,
  body,
}: {
  projectId: string;
  senderId: string;
  body: string;
}): Promise<void> {
  const ctx = await getProjectNotificationContext(projectId);
  if (!ctx) return;

  const sender = ctx.members.find((m) => m.userId === senderId);
  const now = Date.now();

  const recipients = ctx.members.filter((m) => {
    if (m.userId === senderId || !m.notifications.clientMessages) return false;
    const key = `${projectId}:${m.userId}`;
    const lastSent = messageCooldownCache.get(key) ?? 0;
    if (now - lastSent < MESSAGE_COOLDOWN_MS) return false;
    messageCooldownCache.set(key, now);
    return true;
  });

  if (recipients.length === 0) return;

  const baseUrl = resolveBaseUrl();
  const rendered = renderNewMessageEmail({
    senderName: sender?.fullName ?? "A project member",
    projectName: ctx.projectName,
    excerpt: body,
    messagesUrl: `${baseUrl}/projects/${projectId}/messages`,
    settingsUrl: `${baseUrl}/settings?tab=notifications`,
  });

  await Promise.allSettled(
    recipients.map((r) => sendEmail({ to: r.email, ...rendered }))
  );
}

export async function notifyFileUploaded({
  projectId,
  uploaderId,
  fileName,
  sizeBytes,
}: {
  projectId: string;
  uploaderId: string;
  fileName: string;
  sizeBytes: number;
}): Promise<void> {
  const ctx = await getProjectNotificationContext(projectId);
  if (!ctx) return;

  const uploader = ctx.members.find((m) => m.userId === uploaderId);
  const recipients = ctx.members.filter(
    (m) => m.userId !== uploaderId && m.notifications.fileUploads
  );
  if (recipients.length === 0) return;

  const baseUrl = resolveBaseUrl();
  const rendered = renderFileUploadedEmail({
    uploaderName: uploader?.fullName ?? "A project member",
    projectName: ctx.projectName,
    fileName,
    sizeBytes,
    filesUrl: `${baseUrl}/projects/${projectId}/files`,
    settingsUrl: `${baseUrl}/settings?tab=notifications`,
  });

  await Promise.allSettled(
    recipients.map((r) => sendEmail({ to: r.email, ...rendered }))
  );
}

export async function sendTestNotificationEmail({
  email,
  fullName,
}: {
  email: string;
  fullName: string;
}): Promise<SendEmailResult> {
  const baseUrl = resolveBaseUrl();
  const firstName =
    fullName.trim().split(/\s+/)[0] || email.split("@")[0] || "there";
  const rendered = renderTestNotificationEmail({
    recipientName: firstName,
    settingsUrl: `${baseUrl}/settings?tab=notifications`,
  });
  return sendEmail({ to: email, ...rendered });
}
