"use client";

import * as React from "react";
import { Check, Plug2, Search, SlidersHorizontal, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { LoadingState } from "@/components/ui/thinking-orb";
import { ToolBrandIcon } from "@/components/onboarding/tool-icons";
import {
  CONNECTOR_CATALOG,
  type ConnectorCategory,
  type ConnectorDefinition,
} from "@/features/settings/schemas";
import { updateConnectorAction } from "@/features/settings/actions";
import type { WorkspaceConnectorsMap } from "@/types/database";
import { cn } from "@/lib/utils";

type CategoryFilter = "all" | ConnectorCategory;

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "communication", label: "Communication" },
  { id: "files_design", label: "Files & Design" },
  { id: "productivity", label: "Productivity" },
  { id: "billing", label: "Billing" },
];

function ConnectorConfigModal({
  connector,
  entry,
  open,
  onOpenChange,
  onSaved,
  onToast,
}: {
  connector: ConnectorDefinition | null;
  entry: WorkspaceConnectorsMap[string] | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (
    connectorId: string,
    enabled: boolean,
    config: Record<string, string>
  ) => void;
  onToast: (message: string, tone?: "default" | "error") => void;
}) {
  const [values, setValues] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!connector || !open) return;
    const initial: Record<string, string> = {};
    for (const field of connector.fields) {
      initial[field.key] = entry?.config?.[field.key] ?? "";
    }
    setValues(initial);
  }, [connector, entry, open]);

  if (!connector) return null;

  const isConnected = Boolean(entry?.enabled);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateConnectorAction({
      connectorId: connector.id,
      enabled: true,
      config: values,
    });
    setSaving(false);

    if (res.error) {
      onToast(res.error, "error");
      return;
    }

    onSaved(connector.id, true, values);
    onToast(
      res.warning
        ? `${connector.name} updated locally — apply latest SQL migration to persist.`
        : `${connector.name} connected and saved`
    );
    onOpenChange(false);
  };

  const handleDisconnect = async () => {
    setSaving(true);
    const res = await updateConnectorAction({
      connectorId: connector.id,
      enabled: false,
      config: values,
    });
    setSaving(false);

    if (res.error) {
      onToast(res.error, "error");
      return;
    }

    onSaved(connector.id, false, values);
    onToast(`Disconnected ${connector.name}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[480px]">
        <form onSubmit={handleSave} className="flex flex-col">
          <header className="flex items-start justify-between gap-3 border-b border-border px-6 py-5">
            <div className="flex items-center gap-3">
              <ToolBrandIcon
                id={connector.iconId}
                className="h-9 w-9 shrink-0 rounded-full"
              />
              <div>
                <div className="flex items-center gap-2">
                  <DialogTitle className="text-sm font-semibold">
                    {connector.name}
                  </DialogTitle>
                  {isConnected && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Connected
                    </span>
                  )}
                </div>
                <DialogDescription className="mt-0.5 text-xs">
                  {connector.categoryLabel}
                </DialogDescription>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={saving}
              aria-label="Close"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition hover:bg-surface hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="space-y-4 px-6 py-5">
            <p className="text-xs leading-relaxed text-muted-foreground">
              {connector.description}
            </p>

            {connector.fields.map((field) => (
              <div key={field.key} className="space-y-1.5">
                <label
                  htmlFor={`connector-${connector.id}-${field.key}`}
                  className="block text-xs font-medium text-foreground"
                >
                  {field.label}
                </label>
                <input
                  id={`connector-${connector.id}-${field.key}`}
                  type={field.type ?? "text"}
                  value={values[field.key] ?? ""}
                  disabled={saving}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                  placeholder={field.placeholder}
                  className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground transition focus:border-foreground/40 focus:ring-2 focus:ring-foreground/8 focus:outline-none disabled:opacity-50"
                />
                {field.helper && (
                  <p className="text-[11px] text-muted-foreground">
                    {field.helper}
                  </p>
                )}
              </div>
            ))}
          </div>

          <footer className="flex items-center justify-between gap-2 border-t border-border px-6 py-4">
            {isConnected ? (
              <button
                type="button"
                disabled={saving}
                onClick={handleDisconnect}
                className="inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-medium text-red-500 transition hover:bg-red-500/10 disabled:opacity-50 cursor-pointer"
              >
                Disconnect
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => onOpenChange(false)}
                className="inline-flex h-8 items-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition hover:bg-surface disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-8 min-w-[100px] items-center justify-center rounded-lg bg-foreground px-3.5 text-xs font-medium text-background transition hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {saving ? (
                  <LoadingState>Saving…</LoadingState>
                ) : isConnected ? (
                  "Save changes"
                ) : (
                  "Connect"
                )}
              </button>
            </div>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ConnectorsPanel({
  connectors,
  isWorkspaceOwner,
  onConnectorsChange,
  onToast,
}: {
  connectors: WorkspaceConnectorsMap;
  isWorkspaceOwner: boolean;
  onConnectorsChange: (next: WorkspaceConnectorsMap) => void;
  onToast: (message: string, tone?: "default" | "error") => void;
}) {
  const [category, setCategory] = React.useState<CategoryFilter>("all");
  const [query, setQuery] = React.useState("");
  const [configuring, setConfiguring] =
    React.useState<ConnectorDefinition | null>(null);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);

  const connectedCount = React.useMemo(
    () =>
      CONNECTOR_CATALOG.filter((c) => Boolean(connectors[c.id]?.enabled))
        .length,
    [connectors]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONNECTOR_CATALOG.filter((c) => {
      if (category !== "all" && c.category !== category) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const handleToggle = async (
    connector: ConnectorDefinition,
    nextEnabled: boolean
  ) => {
    if (!isWorkspaceOwner) return;
    const existing = connectors[connector.id];
    const nextMap: WorkspaceConnectorsMap = {
      ...connectors,
      [connector.id]: {
        enabled: nextEnabled,
        connectedAt: nextEnabled
          ? (existing?.connectedAt ?? new Date().toISOString())
          : null,
        config: existing?.config ?? {},
      },
    };
    onConnectorsChange(nextMap);
    setTogglingId(connector.id);

    const res = await updateConnectorAction({
      connectorId: connector.id,
      enabled: nextEnabled,
      config: existing?.config ?? {},
    });
    setTogglingId(null);

    if (res.error) {
      onConnectorsChange(connectors);
      onToast(res.error, "error");
      return;
    }

    onToast(
      nextEnabled
        ? `Connected ${connector.name}`
        : `Disconnected ${connector.name}`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Connectors
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground">
              <Check className="h-3 w-3 text-emerald-500" />
              {connectedCount} active
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Connect the everyday tools your studio already uses for messages,
            design files, calendars, and billing.
          </p>
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search connectors…"
            className="h-9 w-full rounded-lg border border-border bg-background pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground transition focus:border-foreground/40 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {CATEGORY_TABS.map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer",
                active
                  ? "border-foreground/20 bg-foreground text-background"
                  : "border-border bg-surface/60 text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 2-Column Dribbble-Inspired Connector Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/30 px-6 py-14 text-center">
          <Plug2 className="h-5 w-5 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium text-foreground">
            No connectors match &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try clearing your search or switching categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {filtered.map((connector) => {
            const entry = connectors[connector.id];
            const isConnected = Boolean(entry?.enabled);
            const busy = togglingId === connector.id;

            return (
              <div
                key={connector.id}
                className={cn(
                  "group flex flex-col justify-between rounded-xl border bg-card p-4 transition-[border-color,box-shadow]",
                  isConnected
                    ? "border-foreground/20 shadow-2xs"
                    : "border-border hover:border-foreground/20"
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <ToolBrandIcon
                        id={connector.iconId}
                        className="h-8 w-8 shrink-0 rounded-full"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate text-sm font-semibold tracking-tight text-foreground">
                            {connector.name}
                          </h3>
                          {isConnected && (
                            <span
                              title="Connected"
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                            />
                          )}
                        </div>
                        <span className="text-[11px] text-muted-foreground">
                          {connector.categoryLabel}
                        </span>
                      </div>
                    </div>

                    <Switch
                      checked={isConnected}
                      disabled={!isWorkspaceOwner || busy}
                      aria-label={`Toggle ${connector.name}`}
                      onCheckedChange={(checked) =>
                        handleToggle(connector, checked)
                      }
                    />
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    {connector.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-[11px] font-medium",
                      isConnected
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-muted-foreground"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        isConnected ? "bg-emerald-500" : "bg-muted-foreground/40"
                      )}
                    />
                    {isConnected ? "Connected" : "Not connected"}
                  </span>

                  {isWorkspaceOwner && (
                    <button
                      type="button"
                      onClick={() => setConfiguring(connector)}
                      className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-[11px] font-medium text-foreground transition hover:bg-surface cursor-pointer"
                    >
                      <SlidersHorizontal className="h-3 w-3 text-muted-foreground" />
                      <span>{isConnected ? "Configure" : "Set up"}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConnectorConfigModal
        connector={configuring}
        entry={configuring ? connectors[configuring.id] : undefined}
        open={Boolean(configuring)}
        onOpenChange={(open) => {
          if (!open) setConfiguring(null);
        }}
        onSaved={(connectorId, enabled, config) => {
          onConnectorsChange({
            ...connectors,
            [connectorId]: {
              enabled,
              connectedAt: enabled ? new Date().toISOString() : null,
              config,
            },
          });
        }}
        onToast={onToast}
      />
    </div>
  );
}
