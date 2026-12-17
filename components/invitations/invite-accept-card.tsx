"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  Loader2,
  LogOut,
  Mail,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthToast, type AuthToastMessage } from "@/components/auth/auth-toast";
import { GoogleButton } from "@/components/auth/google-button";
import {
  acceptInvitationAction,
  switchAccountForInviteAction,
} from "@/features/invitations/actions";
import type { InvitationPreview } from "@/lib/dal/invitations";

export function InviteAcceptCard({
  token,
  preview,
  currentUserEmail,
}: {
  token: string;
  preview: InvitationPreview;
  currentUserEmail: string | null;
}) {
  const router = useRouter();
  const [accepting, setAccepting] = React.useState(false);
  const [switching, setSwitching] = React.useState(false);
  const [shakeKey, setShakeKey] = React.useState(0);
  const [toast, setToast] = React.useState<AuthToastMessage | null>(null);

  const triggerError = React.useCallback((text: string) => {
    setToast({ id: Date.now(), type: "error", text });
    setShakeKey((k) => k + 1);
  }, []);

  const invitePath = `/invite/${token}`;
  const invitedEmail = preview.invited_email ?? "";
  const normalizedCurrent = currentUserEmail?.trim().toLowerCase() ?? null;
  const normalizedInvited = invitedEmail.trim().toLowerCase();
  const emailMatches =
    Boolean(normalizedCurrent) && normalizedCurrent === normalizedInvited;

  const authQuery = `next=${encodeURIComponent(invitePath)}${
    invitedEmail ? `&email=${encodeURIComponent(invitedEmail)}` : ""
  }`;

  const handleAccept = async () => {
    setAccepting(true);
    const res = await acceptInvitationAction(token);
    setAccepting(false);

    if (!res.ok || !res.projectId) {
      triggerError(res.message ?? "Could not accept invitation.");
      return;
    }

    setToast({
      id: Date.now(),
      type: "success",
      text: "Welcome to the workspace! Opening your project…",
    });

    setTimeout(() => {
      router.push(`/projects/${res.projectId}`);
      router.refresh();
    }, 650);
  };

  const handleSwitchAccount = async () => {
    setSwitching(true);
    await switchAccountForInviteAction(token, invitedEmail || undefined);
  };

  // Invalid / Revoked / Expired / Already Accepted states
  if (preview.status !== "valid") {
    const config = {
      not_found: {
        icon: ShieldAlert,
        title: "Invitation not found",
        subtitle:
          "This private invite link is invalid or may have been mistyped.",
      },
      revoked: {
        icon: ShieldAlert,
        title: "Invitation revoked",
        subtitle: `The studio owner revoked this invitation${preview.project_name ? ` for ${preview.project_name}` : ""}.`,
      },
      expired: {
        icon: Clock,
        title: "Invitation expired",
        subtitle:
          "For security, private invite links expire after 7 days. Ask your freelancer for a fresh link.",
      },
      accepted: {
        icon: CheckCircle2,
        title: "Invitation already accepted",
        subtitle: preview.project_name
          ? `You're already invited to ${preview.project_name}.`
          : "This invitation has already been claimed.",
      },
    }[preview.status];

    const Icon = config.icon;

    return (
      <AuthCard showLogo title={config.title} subtitle={config.subtitle}>
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <Icon className="h-5 w-5" />
          </span>

          {preview.status === "accepted" && preview.project_id ? (
            <Link
              href={
                currentUserEmail
                  ? `/projects/${preview.project_id}`
                  : `/login?next=${encodeURIComponent(`/projects/${preview.project_id}`)}`
              }
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <span>
                {currentUserEmail
                  ? "Open Project Workspace"
                  : "Sign in to Open Project"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              href="/"
              className="flex h-10 w-full items-center justify-center rounded-lg border border-zinc-200 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Return to ShipDesk
            </Link>
          )}
        </div>
      </AuthCard>
    );
  }

  return (
    <>
      <AuthToast toast={toast} />

      <AuthCard
        showLogo
        title={`Join ${preview.project_name}`}
        subtitle={`${preview.inviter_name ?? "Your freelancer"} invited you to collaborate in ${preview.workspace_name ?? "ShipDesk"}.`}
        shakeKey={shakeKey}
      >
        {/* Project Invite Summary Pill */}
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <FolderKanban className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                {preview.project_name}
              </div>
              <div className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                {preview.workspace_name} · Private client workspace
              </div>
            </div>
          </div>

          {invitedEmail && (
            <div className="mt-3 flex items-center gap-1.5 border-t border-zinc-200/80 pt-2.5 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                Reserved for <strong className="text-zinc-900 dark:text-zinc-100">{invitedEmail}</strong>
              </span>
            </div>
          )}
        </div>

        {/* State A: Not signed in */}
        {!currentUserEmail && (
          <div className="mt-5 space-y-3">
            <p className="text-center text-[11.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              Verify your email to access messages, tasks, and shared files for
              this project.
            </p>

            <GoogleButton
              label="Continue with Google"
              nextPath={invitePath}
              onError={triggerError}
            />

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href={`/signup?${authQuery}`}
                className="flex h-10 items-center justify-center rounded-lg bg-zinc-950 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Create Account
              </Link>
              <Link
                href={`/login?${authQuery}`}
                className="flex h-10 items-center justify-center rounded-lg border border-zinc-200 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-900"
              >
                Sign In
              </Link>
            </div>
          </div>
        )}

        {/* State B: Signed in with matching email */}
        {currentUserEmail && emailMatches && (
          <div className="mt-5 space-y-3">
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-[11.5px] text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="truncate">
                Verified as <strong>{currentUserEmail}</strong>
              </span>
            </div>

            <button
              type="button"
              disabled={accepting}
              onClick={handleAccept}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 text-xs font-medium text-white shadow-xs transition hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 cursor-pointer"
            >
              {accepting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Joining workspace…
                </>
              ) : (
                <>
                  Accept &amp; Open Project
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        )}

        {/* State C: Signed in with a different email */}
        {currentUserEmail && !emailMatches && (
          <div className="mt-5 space-y-3">
            <div className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-3 text-[11.5px] leading-relaxed text-amber-700 dark:text-amber-300">
              You&apos;re currently signed in as{" "}
              <strong className="break-all">{currentUserEmail}</strong>. Sign in
              with <strong className="break-all">{invitedEmail}</strong> to
              claim this invitation.
            </div>

            <button
              type="button"
              disabled={switching}
              onClick={handleSwitchAccount}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 cursor-pointer"
            >
              {switching ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
              <span>Switch Account</span>
            </button>
          </div>
        )}
      </AuthCard>
    </>
  );
}
