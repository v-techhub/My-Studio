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
  createClientAction,
  updateClientAction,
} from "@/features/clients/actions";
import { clientFormSchema } from "@/features/clients/schemas";
import { resolveAccent } from "@/lib/accent";
import type { Client } from "@/types/database";
import { cn } from "@/lib/utils";

function ClientDrawerForm({
  client,
  accentColor,
  onClose,
}: {
  client?: Client | null;
  accentColor?: string | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const palette = resolveAccent(accentColor);
  const isEditing = Boolean(client);

  const [name, setName] = React.useState(client?.name ?? "");
  const [company, setCompany] = React.useState(client?.company ?? "");
  const [email, setEmail] = React.useState(client?.email ?? "");
  const [phone, setPhone] = React.useState(client?.phone ?? "");
  const [notes, setNotes] = React.useState(client?.notes ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const payload = { name, company, email, phone, notes };
    const parsed = clientFormSchema.safeParse(payload);
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Please check client details."
      );
      return;
    }

    setPending(true);
    const result =
      isEditing && client
        ? await updateClientAction(client.id, payload)
        : await createClientAction(payload);
    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    onClose();
    router.refresh();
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
            htmlFor="client-name"
            className="block text-[10.5px] font-semibold tracking-wider uppercase text-muted-foreground"
          >
            Full Name *
          </label>
          <input
            id="client-name"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Clara Jensen"
            className="h-10 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="client-company"
            className="block text-[10.5px] font-semibold tracking-wider uppercase text-muted-foreground"
          >
            Company / Organization
          </label>
          <input
            id="client-company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Northstar Labs"
            className="h-10 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="client-email"
              className="block text-[10.5px] font-semibold tracking-wider uppercase text-muted-foreground"
            >
              Email
            </label>
            <input
              id="client-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="clara@northstar.io"
              className="h-10 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="client-phone"
              className="block text-[10.5px] font-semibold tracking-wider uppercase text-muted-foreground"
            >
              Phone
            </label>
            <input
              id="client-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 234 5678"
              className="h-10 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="client-notes"
              className="block text-[10.5px] font-semibold tracking-wider uppercase text-muted-foreground"
            >
              Private Notes
            </label>
            <span className="text-[10px] text-muted-foreground">
              Only visible to you
            </span>
          </div>
          <textarea
            id="client-notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Preferred communication style, timezone, key context..."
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
                : "Create Client"}
          </span>
        </button>
      </div>
    </form>
  );
}

export function ClientDrawer({
  open,
  onOpenChange,
  client,
  accentColor,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client?: Client | null;
  accentColor?: string | null;
}) {
  const isEditing = Boolean(client);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col border-l border-border bg-background p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border px-6 py-5 text-left">
          <SheetTitle className="text-base font-semibold tracking-tight text-foreground">
            {isEditing ? "Edit Client" : "New Client"}
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            {isEditing
              ? "Update this client's profile and private studio notes."
              : "Add a client profile to associate with your project workspaces."}
          </SheetDescription>
        </SheetHeader>

        {open && (
          <ClientDrawerForm
            key={client?.id ?? "new"}
            client={client}
            accentColor={accentColor}
            onClose={() => onOpenChange(false)}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}
