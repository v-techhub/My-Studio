import { Resend } from "resend";

const DEFAULT_FROM_EMAIL = "ShipDesk <notifications@shipdesk.space>";

let resendSingleton: Resend | null = null;

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function getResendFromEmail(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
}

export function getResendReplyTo(): string | undefined {
  const val = process.env.RESEND_REPLY_TO?.trim();
  return val && val.length > 0 ? val : undefined;
}

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  if (!resendSingleton) {
    resendSingleton = new Resend(apiKey);
  }
  return resendSingleton;
}

export interface SendEmailPayload {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

export interface SendEmailResult {
  ok: boolean;
  id?: string;
  skipped?: boolean;
  error?: string;
}

export async function sendEmail(
  payload: SendEmailPayload
): Promise<SendEmailResult> {
  const client = getResendClient();
  if (!client) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        `[ShipDesk Email] Skipped "${payload.subject}" — RESEND_API_KEY is not configured.`
      );
    }
    return { ok: false, skipped: true };
  }

  try {
    const { data, error } = await client.emails.send({
      from: getResendFromEmail(),
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
      replyTo: payload.replyTo ?? getResendReplyTo(),
    });

    if (error) {
      console.error("[ShipDesk Email] Resend API error:", error.message);
      return { ok: false, error: error.message };
    }

    return { ok: true, id: data?.id };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to send email.";
    console.error("[ShipDesk Email] Unexpected send error:", message);
    return { ok: false, error: message };
  }
}
