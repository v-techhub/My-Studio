export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

const BRAND_LOGO_URL = "https://shipdesk.space/shipdesk-logo.png";

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function renderEmailShell({
  preheader,
  badge,
  badgeColor = "#2563eb",
  badgeBg = "#eff6ff",
  headline,
  bodyHtml,
  ctaLabel,
  ctaUrl,
  secondaryNoteHtml,
  settingsUrl,
}: {
  preheader: string;
  badge: string;
  badgeColor?: string;
  badgeBg?: string;
  headline: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  secondaryNoteHtml?: string;
  settingsUrl?: string;
}): string {
  const safePreheader = escapeHtml(preheader);
  const safeBadge = escapeHtml(badge);
  const safeHeadline = escapeHtml(headline);
  const safeCtaLabel = escapeHtml(ctaLabel);
  const safeCtaUrl = escapeHtml(ctaUrl);

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeHeadline}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#09090b;-webkit-font-smoothing:antialiased;">
    <!-- Preheader -->
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
      ${safePreheader}
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f4f5;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:540px;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(9,9,11,0.04);">
            <!-- Top cobalt-obsidian accent bar -->
            <tr>
              <td style="height:3px;background:linear-gradient(90deg,#2563eb 0%,#60a5fa 48%,#09090b 100%);font-size:0;line-height:0;">&nbsp;</td>
            </tr>

            <!-- Header -->
            <tr>
              <td style="padding:26px 32px 0 32px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="vertical-align:middle;">
                      <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                        <tr>
                          <td style="vertical-align:middle;padding-right:10px;">
                            <img src="${BRAND_LOGO_URL}" alt="ShipDesk" width="30" height="30" style="display:block;width:30px;height:30px;border-radius:8px;" />
                          </td>
                          <td style="vertical-align:middle;font-size:15px;font-weight:600;letter-spacing:-0.025em;color:#09090b;">
                            ShipDesk
                          </td>
                        </tr>
                      </table>
                    </td>
                    <td align="right" style="vertical-align:middle;">
                      <span style="display:inline-block;padding:4px 9px;border-radius:999px;background-color:${badgeBg};color:${badgeColor};font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:10px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;">
                        ${safeBadge}
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Main Content -->
            <tr>
              <td style="padding:26px 32px 32px 32px;">
                <h1 style="margin:0 0 12px 0;font-size:21px;line-height:1.3;font-weight:600;letter-spacing:-0.03em;color:#09090b;">
                  ${safeHeadline}
                </h1>

                ${bodyHtml}

                <!-- Primary CTA -->
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0 0 0;">
                  <tr>
                    <td align="center" style="background-color:#09090b;border-radius:10px;">
                      <a href="${safeCtaUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 22px;font-size:13px;font-weight:600;color:#fafafa;text-decoration:none;letter-spacing:-0.01em;">
                        ${safeCtaLabel} &rarr;
                      </a>
                    </td>
                  </tr>
                </table>

                ${
                  secondaryNoteHtml
                    ? `<div style="margin-top:20px;font-size:12px;line-height:1.6;color:#71717a;">${secondaryNoteHtml}</div>`
                    : ""
                }
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding:18px 32px;background-color:#fafafa;border-top:1px solid #f4f4f5;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="font-size:11px;line-height:1.5;color:#71717a;">
                      <strong style="color:#52525b;font-weight:600;">ShipDesk</strong> &middot; Calm client workspaces
                    </td>
                    ${
                      settingsUrl
                        ? `<td align="right" style="font-size:11px;line-height:1.5;">
                            <a href="${escapeHtml(settingsUrl)}" style="color:#71717a;text-decoration:underline;">Notification settings</a>
                          </td>`
                        : `<td align="right" style="font-size:11px;line-height:1.5;color:#a1a1aa;">shipdesk.space</td>`
                    }
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderWelcomeEmail({
  firstName,
  studioName,
  dashboardUrl,
  settingsUrl,
}: {
  firstName: string;
  studioName: string;
  dashboardUrl: string;
  settingsUrl: string;
}): RenderedEmail {
  const safeName = escapeHtml(firstName);
  const safeStudio = escapeHtml(studioName);

  const bodyHtml = `
    <p style="margin:0 0 20px 0;font-size:14px;line-height:1.65;color:#52525b;">
      Hi ${safeName} — <strong style="color:#09090b;font-weight:600;">${safeStudio}</strong> is live on ShipDesk.
      Your client messaging, visual timelines, Kanban boards, and private deliverables now live in one calm workspace.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fafafa;border:1px solid #e4e4e7;border-radius:12px;">
      <tr>
        <td style="padding:16px 18px;">
          <div style="font-size:11px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#71717a;margin-bottom:10px;">
            Three fast ways to start
          </div>
          <div style="font-size:13px;line-height:1.6;color:#27272a;margin-bottom:6px;">
            <strong style="color:#2563eb;">01</strong>&nbsp;&nbsp;Create a dedicated workspace for your next client project.
          </div>
          <div style="font-size:13px;line-height:1.6;color:#27272a;margin-bottom:6px;">
            <strong style="color:#2563eb;">02</strong>&nbsp;&nbsp;Map milestones on the Timeline or organize tasks on the Board.
          </div>
          <div style="font-size:13px;line-height:1.6;color:#27272a;">
            <strong style="color:#2563eb;">03</strong>&nbsp;&nbsp;Send a private client invite link — no messy threads required.
          </div>
        </td>
      </tr>
    </table>
  `;

  return {
    subject: `Welcome to ShipDesk, ${firstName}`,
    html: renderEmailShell({
      preheader: `${studioName} is ready on ShipDesk.`,
      badge: "Welcome",
      headline: `Your studio is ready, ${firstName}`,
      bodyHtml,
      ctaLabel: "Open your studio",
      ctaUrl: dashboardUrl,
      settingsUrl,
    }),
    text: `Hi ${firstName},\n\n${studioName} is live on ShipDesk.\n\nOpen your studio: ${dashboardUrl}\n\nManage notifications: ${settingsUrl}`,
  };
}

export function renderClientInvitationEmail({
  inviterName,
  projectName,
  inviteUrl,
}: {
  inviterName: string;
  projectName: string;
  inviteUrl: string;
}): RenderedEmail {
  const safeInviter = escapeHtml(inviterName);
  const safeProject = escapeHtml(projectName);

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-size:14px;line-height:1.65;color:#52525b;">
      <strong style="color:#09090b;font-weight:600;">${safeInviter}</strong> invited you to collaborate inside a private ShipDesk workspace.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fafafa;border:1px solid #e4e4e7;border-radius:12px;">
      <tr>
        <td style="padding:16px 18px;">
          <div style="font-size:10.5px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#71717a;">
            Project workspace
          </div>
          <div style="margin-top:4px;font-size:16px;font-weight:600;letter-spacing:-0.02em;color:#09090b;">
            ${safeProject}
          </div>
          <div style="margin-top:6px;font-size:12px;color:#71717a;">
            View live timelines, share feedback, track deliverables, and download files in one place.
          </div>
        </td>
      </tr>
    </table>
  `;

  return {
    subject: `${inviterName} invited you to ${projectName} on ShipDesk`,
    html: renderEmailShell({
      preheader: `Join ${projectName} on ShipDesk to track progress, message, and download files.`,
      badge: "Workspace invite",
      headline: `You're invited to ${projectName}`,
      bodyHtml,
      ctaLabel: "Accept invitation",
      ctaUrl: inviteUrl,
      secondaryNoteHtml: `This private invitation link expires in 7 days. If the button doesn't work, paste this link into your browser:<br/><a href="${escapeHtml(inviteUrl)}" style="color:#2563eb;word-break:break-all;">${escapeHtml(inviteUrl)}</a>`,
    }),
    text: `${inviterName} invited you to ${projectName} on ShipDesk.\n\nAccept invitation: ${inviteUrl}\n\nThis link expires in 7 days.`,
  };
}

export function renderTaskAssignedEmail({
  assignerName,
  projectName,
  taskTitle,
  priority,
  dueDate,
  taskUrl,
  settingsUrl,
}: {
  assignerName: string;
  projectName: string;
  taskTitle: string;
  priority: string;
  dueDate: string | null;
  taskUrl: string;
  settingsUrl: string;
}): RenderedEmail {
  const safeAssigner = escapeHtml(assignerName);
  const safeProject = escapeHtml(projectName);
  const safeTitle = escapeHtml(taskTitle);
  const safePriority = escapeHtml(priority);
  const priorityColors: Record<string, string> = {
    urgent: "#ef4444",
    high: "#f97316",
    medium: "#f59e0b",
    low: "#71717a",
  };
  const dot = priorityColors[priority.toLowerCase()] ?? "#71717a";

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-size:14px;line-height:1.65;color:#52525b;">
      <strong style="color:#09090b;font-weight:600;">${safeAssigner}</strong> assigned a task to you in <strong style="color:#09090b;font-weight:600;">${safeProject}</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fafafa;border:1px solid #e4e4e7;border-radius:12px;">
      <tr>
        <td style="padding:16px 18px;">
          <div style="font-size:15px;font-weight:600;letter-spacing:-0.015em;color:#09090b;">
            ${safeTitle}
          </div>
          <div style="margin-top:10px;font-size:12px;color:#52525b;">
            <span style="display:inline-block;width:7px;height:7px;border-radius:50%;background-color:${dot};margin-right:6px;vertical-align:middle;"></span>
            <span style="text-transform:capitalize;vertical-align:middle;">${safePriority} priority</span>
            ${
              dueDate
                ? `&nbsp;&nbsp;&middot;&nbsp;&nbsp;<span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#09090b;vertical-align:middle;">Due ${escapeHtml(dueDate)}</span>`
                : ""
            }
          </div>
        </td>
      </tr>
    </table>
  `;

  return {
    subject: `Assigned to you: ${taskTitle} (${projectName})`,
    html: renderEmailShell({
      preheader: `${assignerName} assigned "${taskTitle}" to you in ${projectName}.`,
      badge: "Task assigned",
      headline: "New task assigned to you",
      bodyHtml,
      ctaLabel: "View task",
      ctaUrl: taskUrl,
      settingsUrl,
    }),
    text: `${assignerName} assigned "${taskTitle}" to you in ${projectName}.\nPriority: ${priority}${dueDate ? ` | Due: ${dueDate}` : ""}\n\nView task: ${taskUrl}`,
  };
}

export function renderTaskStatusEmail({
  actorName,
  projectName,
  taskTitle,
  statusLabel,
  isDone,
  taskUrl,
  settingsUrl,
}: {
  actorName: string;
  projectName: string;
  taskTitle: string;
  statusLabel: string;
  isDone: boolean;
  taskUrl: string;
  settingsUrl: string;
}): RenderedEmail {
  const safeActor = escapeHtml(actorName);
  const safeProject = escapeHtml(projectName);
  const safeTitle = escapeHtml(taskTitle);
  const safeStatus = escapeHtml(statusLabel);

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-size:14px;line-height:1.65;color:#52525b;">
      <strong style="color:#09090b;font-weight:600;">${safeActor}</strong> updated a deliverable in <strong style="color:#09090b;font-weight:600;">${safeProject}</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fafafa;border:1px solid #e4e4e7;border-radius:12px;">
      <tr>
        <td style="padding:16px 18px;">
          <div style="font-size:15px;font-weight:600;letter-spacing:-0.015em;color:#09090b;">
            ${safeTitle}
          </div>
          <div style="margin-top:10px;">
            <span style="display:inline-block;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:600;background-color:${isDone ? "#ecfdf5" : "#fffbeb"};color:${isDone ? "#059669" : "#d97706"};border:1px solid ${isDone ? "#a7f3d0" : "#fde68a"};">
              ${safeStatus}
            </span>
          </div>
        </td>
      </tr>
    </table>
  `;

  return {
    subject: `${isDone ? "Completed" : "In Review"}: ${taskTitle} (${projectName})`,
    html: renderEmailShell({
      preheader: `${actorName} moved "${taskTitle}" to ${statusLabel}.`,
      badge: isDone ? "Completed" : "In review",
      badgeColor: isDone ? "#059669" : "#d97706",
      badgeBg: isDone ? "#ecfdf5" : "#fffbeb",
      headline: `Task moved to ${statusLabel}`,
      bodyHtml,
      ctaLabel: "Open project tasks",
      ctaUrl: taskUrl,
      settingsUrl,
    }),
    text: `${actorName} moved "${taskTitle}" to ${statusLabel} in ${projectName}.\n\nOpen tasks: ${taskUrl}`,
  };
}

export function renderNewMessageEmail({
  senderName,
  projectName,
  excerpt,
  messagesUrl,
  settingsUrl,
}: {
  senderName: string;
  projectName: string;
  excerpt: string;
  messagesUrl: string;
  settingsUrl: string;
}): RenderedEmail {
  const safeSender = escapeHtml(senderName);
  const safeProject = escapeHtml(projectName);
  const trimmed =
    excerpt.length > 360 ? `${excerpt.slice(0, 357).trim()}…` : excerpt;
  const safeExcerpt = escapeHtml(trimmed).replace(/\n/g, "<br/>");

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-size:14px;line-height:1.65;color:#52525b;">
      <strong style="color:#09090b;font-weight:600;">${safeSender}</strong> sent a new message in <strong style="color:#09090b;font-weight:600;">${safeProject}</strong>:
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fafafa;border:1px solid #e4e4e7;border-left:3px solid #2563eb;border-radius:10px;">
      <tr>
        <td style="padding:16px 18px;font-size:13.5px;line-height:1.65;color:#18181b;">
          ${safeExcerpt}
        </td>
      </tr>
    </table>
  `;

  return {
    subject: `New message from ${senderName} in ${projectName}`,
    html: renderEmailShell({
      preheader: `${senderName}: ${trimmed.slice(0, 110)}`,
      badge: "New message",
      headline: `New message in ${projectName}`,
      bodyHtml,
      ctaLabel: "Reply in ShipDesk",
      ctaUrl: messagesUrl,
      settingsUrl,
    }),
    text: `${senderName} sent a message in ${projectName}:\n\n"${trimmed}"\n\nReply in ShipDesk: ${messagesUrl}`,
  };
}

export function renderFileUploadedEmail({
  uploaderName,
  projectName,
  fileName,
  sizeBytes,
  filesUrl,
  settingsUrl,
}: {
  uploaderName: string;
  projectName: string;
  fileName: string;
  sizeBytes: number;
  filesUrl: string;
  settingsUrl: string;
}): RenderedEmail {
  const safeUploader = escapeHtml(uploaderName);
  const safeProject = escapeHtml(projectName);
  const safeFile = escapeHtml(fileName);
  const formattedSize = formatBytes(sizeBytes);

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-size:14px;line-height:1.65;color:#52525b;">
      <strong style="color:#09090b;font-weight:600;">${safeUploader}</strong> uploaded a new file to <strong style="color:#09090b;font-weight:600;">${safeProject}</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fafafa;border:1px solid #e4e4e7;border-radius:12px;">
      <tr>
        <td style="padding:16px 18px;">
          <div style="font-size:14px;font-weight:600;color:#09090b;word-break:break-word;">
            ${safeFile}
          </div>
          <div style="margin-top:4px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:#71717a;">
            ${escapeHtml(formattedSize)} &middot; Private project storage
          </div>
        </td>
      </tr>
    </table>
  `;

  return {
    subject: `New file in ${projectName}: ${fileName}`,
    html: renderEmailShell({
      preheader: `${uploaderName} uploaded ${fileName} (${formattedSize}) to ${projectName}.`,
      badge: "File shared",
      headline: "New deliverable uploaded",
      bodyHtml,
      ctaLabel: "View project files",
      ctaUrl: filesUrl,
      settingsUrl,
    }),
    text: `${uploaderName} uploaded ${fileName} (${formattedSize}) to ${projectName}.\n\nView files: ${filesUrl}`,
  };
}

export function renderTestNotificationEmail({
  recipientName,
  settingsUrl,
}: {
  recipientName: string;
  settingsUrl: string;
}): RenderedEmail {
  const safeName = escapeHtml(recipientName);

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-size:14px;line-height:1.65;color:#52525b;">
      Hi ${safeName} — your <strong style="color:#09090b;font-weight:600;">Resend</strong> email pipeline is connected and delivering from <strong style="color:#09090b;font-weight:600;">ShipDesk</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;">
      <tr>
        <td style="padding:14px 16px;font-size:12.5px;line-height:1.5;color:#065f46;">
          <strong>Status: Verified &amp; Active</strong><br/>
          Client invitations, task assignments, milestone updates, messages, and file alerts will follow your notification toggles.
        </td>
      </tr>
    </table>
  `;

  return {
    subject: "ShipDesk notifications are live",
    html: renderEmailShell({
      preheader: "Your ShipDesk Resend email notifications are working.",
      badge: "Test email",
      badgeColor: "#059669",
      badgeBg: "#ecfdf5",
      headline: "Resend is connected and ready",
      bodyHtml,
      ctaLabel: "Manage preferences",
      ctaUrl: settingsUrl,
      settingsUrl,
    }),
    text: `Hi ${recipientName},\n\nYour ShipDesk Resend email notifications are connected and working.\n\nManage preferences: ${settingsUrl}`,
  };
}
