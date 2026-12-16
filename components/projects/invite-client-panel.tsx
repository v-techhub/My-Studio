"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Link2,
  Copy,
  Check,
  Loader2,
  X,
  Clock,
  ShieldCheck,
} from "lucide-react";
import {
  createInvitationAction,
  revokeInvitationAction,
} from "@/features/invitations/actions";
import { resolveAccent } from "@/lib/accent";
import type { ProjectInvitationItem } from "@/lib/dal/invitations";
import { cn } from "@/lib/utils";

export function InviteClientPanel({
  projectId,
  defaultEmail,
  invitations,
  accentColor,
}: {
  projectId: string;
  defaultEmail?: string | null;
  invitations: ProjectInvitationItem[];
  accentColor?: string | null;
}) {
  const router = useRouter();
  const palette = resolveAccent(accentColor);

  const [email, setEmail] = React.useState(defaultEmail ?? "");
  const [creating, setCreating] = React.useState(false);
  const [revokingId, setRevokingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [generatedUrl, setGeneratedUrl] = React.useState<string | null>(null);
  const [generatedFor, setGeneratedFor] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  const handleGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setCreating(true);

    const res = await createInvitationAction({ projectId, email });
    setCreating(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    if (res.inviteUrl) {
      setGeneratedUrl(res.inviteUrl);
      setGeneratedFor(res.invitation?.email ?? email);
      setCopied(false);
      router.refresh();
    }
  };

  const handleCopy = async () => {
    if (!generatedUrl) return;
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback: select input manually
    }
  };

  const handleRevoke = async (invitationId: string) => {
    setRevokingId(invitationId);
    const res = await revokeInvitationAction(projectId, invitationId);
    setRevokingId(null);
    if (res.error) {
      setError(res.error);
      return;
    }
    router.refresh();
  };

  return (
    <div className="mt-5 border-t border-border pt-4">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
        <Link2 className={cn("h-3.5 w-3.5", palette.text)} />
        Invite Client via Private Link
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
        Generate an expiring 7-day link bound to your client&apos;s email. They
        will only see this project.
      </p>

      <form onSubmit={handleGenerate} className="mt-3 space-y-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="client@company.com"
          aria-label="Client email address"
          className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground transition focus:border-foreground/40 focus:outline-none"
        />

        {error && (
          <p className="text-[11px] font-medium text-red-500">{error}</p>
        )}

        <button
          type="submit"
          disabled={creating || !email.trim()}
          className={cn(
            "inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium shadow-xs transition disabled:opacity-50 cursor-pointer",
            palette.bg,
            palette.bgHover
          )}
        >
          {creating ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Generating link…
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5" />
              Generate Private Link
            </>
          )}
        </button>
      </form>

      {generatedUrl && (
        <div className="mt-3 rounded-lg border border-border bg-surface/70 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-500">
              <ShieldCheck className="h-3.5 w-3.5" />
              Ready for {generatedFor}
            </span>
            <button
              type="button"
              onClick={() => setGeneratedUrl(null)}
              aria-label="Dismiss generated link"
              className="text-muted-foreground transition hover:text-foreground cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <input
              type="text"
              readOnly
              value={generatedUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="h-8 min-w-0 flex-1 rounded-md border border-border bg-background px-2 font-mono text-[10.5px] text-foreground focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-border bg-background px-2.5 text-[11px] font-medium text-foreground transition hover:bg-surface cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-500" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy
                </>
              )}
            </button>
          </div>
          <p className="mt-1.5 text-[10px] text-muted-foreground">
            Copy and send this link now — for security, the raw token is only
            shown once.
          </p>
        </div>
      )}

      {invitations.length > 0 && (
        <div className="mt-4">
          <div className="font-mono text-[10px] font-medium tracking-wider uppercase text-muted-foreground">
            Pending Invitations ({invitations.length})
          </div>
          <ul className="mt-2 space-y-2">
            {invitations.map((inv) => {
              const expired = inv.isExpired;
              return (
                <li
                  key={inv.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background/60 px-2.5 py-2"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[11.5px] font-medium text-foreground">
                      {inv.email}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Clock className="h-2.5 w-2.5" />
                      {expired
                        ? "Expired"
                        : `Expires ${new Date(inv.expires_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={revokingId === inv.id}
                    onClick={() => handleRevoke(inv.id)}
                    className="shrink-0 rounded-md px-2 py-1 text-[10.5px] font-medium text-muted-foreground transition hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50 cursor-pointer"
                  >
                    {revokingId === inv.id ? "…" : "Revoke"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
