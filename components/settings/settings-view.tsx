"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  Camera,
  Check,
  Download,
  KeyRound,
  Monitor,
  Moon,
  Palette,
  Plug2,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  User2,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StudioToast, useStudioToast } from "@/components/ui/studio-toast";
import { LoadingState } from "@/components/ui/thinking-orb";
import { UserAvatar } from "@/components/ui/user-avatar";
import { ConnectorsPanel } from "./connectors-panel";
import {
  removeProfileAvatarAction,
  sendTestNotificationEmailAction,
  updateGeneralSettingsAction,
  updatePreferencesAction,
  uploadProfileAvatarAction,
} from "@/features/settings/actions";
import { ACCENT_MAP, resolveAccent, type AccentColor } from "@/lib/accent";
import { playUiTick, setSoundCuesEnabled } from "@/lib/audio/sound-cues";
import type { SettingsPageData } from "@/lib/dal/settings";
import { TASK_GROUP_BY_OPTIONS } from "@/lib/tasks/grouping";
import type {
  UserNotificationPreferences,
  UserPreferences,
  WorkspaceConnectorsMap,
} from "@/types/database";
import { cn } from "@/lib/utils";

type SettingsTab =
  | "general"
  | "preferences"
  | "notifications"
  | "connectors"
  | "security";

const NAV_GROUPS: Array<{
  heading: string;
  items: Array<{
    id: SettingsTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}> = [
  {
    heading: "Account & Studio",
    items: [
      { id: "general", label: "General", icon: User2 },
      { id: "preferences", label: "Preferences", icon: Palette },
      { id: "notifications", label: "Notifications", icon: Bell },
    ],
  },
  {
    heading: "Workspace",
    items: [
      { id: "connectors", label: "Connectors", icon: Plug2 },
      { id: "security", label: "Security & Data", icon: ShieldCheck },
    ],
  },
];

const DISCIPLINES = [
  "Product Design",
  "Brand & Identity",
  "Web Development",
  "Software Engineering",
  "Architecture & Interior",
  "Creative Direction",
  "Consulting & Strategy",
  "Copywriting & Content",
];

const CLIENT_VOLUMES = ["1–3 clients", "4–8 clients", "9–15 clients", "15+ clients"];

function GroupedSettingRow({
  title,
  description,
  control,
}: {
  title: string;
  description?: string;
  control: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:flex-nowrap">
      <div className="min-w-0">
        <p className="text-xs font-medium text-foreground">{title}</p>
        {description && (
          <p className="mt-0.5 text-[11.5px] text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

function ThemePreviewCard({
  mode,
  label,
  icon,
  active,
  onSelect,
}: {
  mode: "light" | "dark" | "system";
  label: string;
  icon: React.ReactNode;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border text-left transition cursor-pointer",
        active
          ? "border-foreground ring-2 ring-foreground/15"
          : "border-border hover:border-foreground/30"
      )}
    >
      {/* Mini UI window preview */}
      <div className="relative h-20 w-full overflow-hidden border-b border-border/70">
        {mode === "light" && (
          <div className="flex h-full w-full bg-[#fafafa] p-2.5">
            <div className="w-7 rounded-md border border-zinc-200 bg-white" />
            <div className="ml-2 flex-1 space-y-1.5">
              <div className="h-2.5 w-14 rounded bg-zinc-200" />
              <div className="h-9 rounded-md border border-zinc-200 bg-white p-1.5">
                <div className="h-1.5 w-10 rounded bg-blue-500/80" />
                <div className="mt-1.5 h-1.5 w-16 rounded bg-zinc-200" />
              </div>
            </div>
          </div>
        )}
        {mode === "dark" && (
          <div className="flex h-full w-full bg-[#09090b] p-2.5">
            <div className="w-7 rounded-md border border-zinc-800 bg-[#111113]" />
            <div className="ml-2 flex-1 space-y-1.5">
              <div className="h-2.5 w-14 rounded bg-zinc-800" />
              <div className="h-9 rounded-md border border-zinc-800 bg-[#111113] p-1.5">
                <div className="h-1.5 w-10 rounded bg-blue-500/80" />
                <div className="mt-1.5 h-1.5 w-16 rounded bg-zinc-800" />
              </div>
            </div>
          </div>
        )}
        {mode === "system" && (
          <div className="grid h-full w-full grid-cols-2">
            <div className="bg-[#fafafa] p-2">
              <div className="h-full rounded-md border border-zinc-200 bg-white p-1.5">
                <div className="h-1.5 w-7 rounded bg-blue-500/80" />
                <div className="mt-1.5 h-1.5 w-9 rounded bg-zinc-200" />
              </div>
            </div>
            <div className="bg-[#09090b] p-2">
              <div className="h-full rounded-md border border-zinc-800 bg-[#111113] p-1.5">
                <div className="h-1.5 w-7 rounded bg-blue-500/80" />
                <div className="mt-1.5 h-1.5 w-9 rounded bg-zinc-800" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 bg-card px-3 py-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          {icon}
          {label}
        </span>
        {active && (
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-background">
            <Check className="h-2.5 w-2.5" />
          </span>
        )}
      </div>
    </button>
  );
}

function TaskViewPreviewCard({
  mode,
  label,
  active,
  onSelect,
}: {
  mode: "timeline" | "board" | "list";
  label: string;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border text-left transition cursor-pointer",
        active
          ? "border-foreground ring-2 ring-foreground/15"
          : "border-border hover:border-foreground/30"
      )}
    >
      <div className="h-[74px] w-full border-b border-border/70 bg-surface/60 p-2.5">
        {mode === "timeline" && (
          <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-md border border-border/70 bg-background p-2">
            {/* Subtle vertical grid hairlines */}
            <div className="pointer-events-none absolute inset-y-0 left-1/3 w-px bg-border/50" />
            <div className="pointer-events-none absolute inset-y-0 left-2/3 w-px bg-border/50" />
            <div className="pointer-events-none absolute inset-y-0 left-[58%] w-px bg-red-500/60" />
            <div className="relative flex items-center gap-1.5">
              <span className="h-1.5 w-6 rounded-full bg-muted-foreground/30" />
              <span className="ml-1 h-2 w-12 rounded-full bg-blue-500/85" />
            </div>
            <div className="relative flex items-center gap-1.5">
              <span className="h-1.5 w-5 rounded-full bg-muted-foreground/30" />
              <span className="ml-5 h-2 w-14 rounded-full bg-emerald-500/85" />
            </div>
            <div className="relative flex items-center gap-1.5">
              <span className="h-1.5 w-6 rounded-full bg-muted-foreground/30" />
              <span className="ml-9 h-2 w-10 rounded-full bg-amber-500/85" />
            </div>
          </div>
        )}

        {mode === "board" && (
          <div className="grid h-full w-full grid-cols-3 gap-1.5">
            {[
              { dot: "bg-zinc-400", cards: 2 },
              { dot: "bg-blue-500", cards: 1 },
              { dot: "bg-emerald-500", cards: 2 },
            ].map((col, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-1 rounded-md border border-border/70 bg-background p-1.5"
              >
                <div className="flex items-center gap-1">
                  <span className={cn("h-1.5 w-1.5 rounded-full", col.dot)} />
                  <span className="h-1 w-5 rounded bg-muted-foreground/30" />
                </div>
                {Array.from({ length: col.cards }).map((_, cIdx) => (
                  <div
                    key={cIdx}
                    className="h-3 rounded border border-border/70 bg-surface/80"
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        {mode === "list" && (
          <div className="flex h-full w-full flex-col justify-between rounded-md border border-border/70 bg-background p-2">
            {[
              { dot: "bg-blue-500", w: "w-16" },
              { dot: "bg-amber-500", w: "w-20" },
              { dot: "bg-emerald-500", w: "w-14" },
            ].map((row, idx) => (
              <div key={idx} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className={cn("h-1.5 w-1.5 rounded-full", row.dot)} />
                  <span className={cn("h-1.5 rounded bg-foreground/35", row.w)} />
                </div>
                <span className="h-1.5 w-5 rounded-full bg-muted-foreground/25" />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 bg-card px-3 py-2">
        <span className="text-xs font-medium text-foreground">{label}</span>
        {active && (
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-background">
            <Check className="h-2.5 w-2.5" />
          </span>
        )}
      </div>
    </button>
  );
}

function GroupingMiniPreview({
  groupBy,
}: {
  groupBy: UserPreferences["defaultTasksGroupBy"];
}) {
  const pillsByMode: Record<
    UserPreferences["defaultTasksGroupBy"],
    Array<{ label: string; dot?: string }>
  > = {
    phase: [
      { label: "Planning", dot: "bg-blue-500" },
      { label: "Design", dot: "bg-violet-500" },
      { label: "Build", dot: "bg-emerald-500" },
    ],
    status: [
      { label: "To Do", dot: "bg-zinc-400" },
      { label: "In Progress", dot: "bg-blue-500" },
      { label: "Done", dot: "bg-emerald-500" },
    ],
    priority: [
      { label: "Urgent", dot: "bg-red-500" },
      { label: "High", dot: "bg-orange-500" },
      { label: "Medium", dot: "bg-amber-500" },
    ],
    assignee: [
      { label: "You", dot: "bg-blue-500" },
      { label: "Client", dot: "bg-emerald-500" },
      { label: "Unassigned", dot: "bg-zinc-400" },
    ],
    due_date: [
      { label: "Overdue", dot: "bg-red-500" },
      { label: "Today", dot: "bg-amber-500" },
      { label: "This week", dot: "bg-blue-500" },
    ],
    none: [{ label: "Flat ungrouped list" }],
  };

  const pills = pillsByMode[groupBy];

  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
      {pills.map((pill) => (
        <span
          key={pill.label}
          className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-surface px-2 py-0.5 text-[10.5px] text-muted-foreground"
        >
          {pill.dot && (
            <span className={cn("h-1.5 w-1.5 rounded-full", pill.dot)} />
          )}
          {pill.label}
        </span>
      ))}
    </div>
  );
}

export function SettingsView({
  initialData,
}: {
  initialData: SettingsPageData;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme, setTheme } = useTheme();
  const { toast, showToast } = useStudioToast();

  const tabParam = searchParams.get("tab") as SettingsTab | null;
  const validTabs: SettingsTab[] = [
    "general",
    "preferences",
    "notifications",
    "connectors",
    "security",
  ];
  const initialTab: SettingsTab =
    tabParam && validTabs.includes(tabParam) ? tabParam : "general";

  const [activeTab, setActiveTab] = React.useState<SettingsTab>(initialTab);

  // General form state
  const [savedGeneral, setSavedGeneral] = React.useState({
    fullName: initialData.fullName,
    studioName: initialData.studioName,
    discipline: initialData.discipline,
    clientVolume: initialData.clientVolume,
    avatarUrl: initialData.avatarUrl ?? "",
  });
  const [fullName, setFullName] = React.useState(initialData.fullName);
  const [studioName, setStudioName] = React.useState(initialData.studioName);
  const [discipline, setDiscipline] = React.useState(initialData.discipline);
  const [clientVolume, setClientVolume] = React.useState(
    initialData.clientVolume
  );
  const [avatarUrl, setAvatarUrl] = React.useState(initialData.avatarUrl ?? "");
  const [savingGeneral, setSavingGeneral] = React.useState(false);
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Preferences & Accent state
  const [accentColor, setAccentColor] = React.useState<AccentColor>(
    resolveAccent(initialData.accentColor).key
  );
  const [preferences, setPreferences] = React.useState<UserPreferences>(
    initialData.preferences
  );
  const [connectors, setConnectors] = React.useState<WorkspaceConnectorsMap>(
    initialData.connectors
  );
  const [sendingTestEmail, setSendingTestEmail] = React.useState(false);

  const isGeneralDirty =
    fullName !== savedGeneral.fullName ||
    studioName !== savedGeneral.studioName ||
    discipline !== savedGeneral.discipline ||
    clientVolume !== savedGeneral.clientVolume ||
    avatarUrl !== savedGeneral.avatarUrl;

  const selectTab = (tab: SettingsTab) => {
    setActiveTab(tab);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.replace(`/settings?${params.toString()}`, { scroll: false });
  };

  const handleSaveGeneral = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSavingGeneral(true);
    const res = await updateGeneralSettingsAction({
      fullName,
      studioName,
      discipline: discipline || null,
      clientVolume: clientVolume || null,
      avatarUrl: avatarUrl || null,
    });
    setSavingGeneral(false);

    if (res.error) {
      showToast(res.error, "error");
      return;
    }

    setSavedGeneral({
      fullName,
      studioName,
      discipline,
      clientVolume,
      avatarUrl: res.avatarUrl ?? "",
    });
    showToast("Saved profile & studio settings");
    router.refresh();
  };

  const handleResetGeneral = () => {
    setFullName(savedGeneral.fullName);
    setStudioName(savedGeneral.studioName);
    setDiscipline(savedGeneral.discipline);
    setClientVolume(savedGeneral.clientVolume);
    setAvatarUrl(savedGeneral.avatarUrl);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    setUploadingAvatar(true);
    const formData = new FormData();
    formData.append("file", file);

    const res = await uploadProfileAvatarAction(formData);
    setUploadingAvatar(false);

    if (res.error) {
      showToast(res.error, "error");
      return;
    }

    const nextUrl = res.avatarUrl ?? "";
    setAvatarUrl(nextUrl);
    setSavedGeneral((prev) => ({ ...prev, avatarUrl: nextUrl }));
    showToast("Updated profile photo");
    router.refresh();
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    const res = await removeProfileAvatarAction();
    setUploadingAvatar(false);

    if (res.error) {
      showToast(res.error, "error");
      return;
    }

    setAvatarUrl("");
    setSavedGeneral((prev) => ({ ...prev, avatarUrl: "" }));
    showToast("Removed profile photo");
    router.refresh();
  };

  const handleAccentChange = async (nextAccent: AccentColor) => {
    const prev = accentColor;
    setAccentColor(nextAccent);
    const res = await updatePreferencesAction({ accentColor: nextAccent });
    if (res.error) {
      setAccentColor(prev);
      showToast(res.error, "error");
      return;
    }
    showToast(`Accent set to ${ACCENT_MAP[nextAccent].label}`);
    router.refresh();
  };

  const handlePreferencePatch = async (patch: Partial<UserPreferences>) => {
    const prev = preferences;
    const next: UserPreferences = {
      ...preferences,
      ...patch,
      notifications: {
        ...preferences.notifications,
        ...(patch.notifications ?? {}),
      },
    };
    setPreferences(next);

    const res = await updatePreferencesAction({ preferences: patch });
    if (res.error) {
      setPreferences(prev);
      showToast(res.error, "error");
      return;
    }
    showToast("Preference updated");
  };

  const handleNotificationToggle = (
    key: keyof UserNotificationPreferences,
    checked: boolean
  ) => {
    void handlePreferencePatch({
      notifications: {
        ...preferences.notifications,
        [key]: checked,
      },
    });
  };

  const handleSendTestEmail = async () => {
    setSendingTestEmail(true);
    const res = await sendTestNotificationEmailAction();
    setSendingTestEmail(false);

    if (res.error) {
      showToast(res.error, "error");
      return;
    }

    showToast(`Test email sent to ${initialData.email}`);
  };

  const handleExportSnapshot = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      product: "ShipDesk",
      profile: {
        fullName,
        email: initialData.email,
        discipline,
        clientVolume,
        accentColor,
      },
      workspace: {
        name: studioName,
      },
      preferences,
      connectors,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shipdesk-settings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported workspace settings JSON");
  };

  const connectedCount = Object.values(connectors).filter(
    (c) => c.enabled
  ).length;

  return (
    <div className="w-full px-5 py-7 pb-24 sm:px-8 sm:py-9">
      {/* Page Header */}
      <div className="border-b border-border pb-6">
        <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          Manage your profile, workspace preferences, notifications, and studio
          connectors.
        </p>
      </div>

      {/* Mobile Horizontal Nav */}
      <div className="no-scrollbar mt-5 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
        {NAV_GROUPS.flatMap((g) => g.items).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectTab(item.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer",
                active
                  ? "border-foreground/20 bg-foreground text-background"
                  : "border-border bg-surface/60 text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Two-Tier Desktop Layout */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[216px_minmax(0,1fr)]">
        {/* Sticky Left Sub-Navigation */}
        <aside className="hidden lg:block">
          <nav
            aria-label="Settings sections"
            className="sticky top-6 space-y-6"
          >
            {NAV_GROUPS.map((group) => (
              <div key={group.heading}>
                <p className="mb-1.5 px-2.5 font-mono text-[10px] font-medium tracking-wider uppercase text-muted-foreground">
                  {group.heading}
                </p>
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => selectTab(item.id)}
                          className={cn(
                            "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition cursor-pointer",
                            active
                              ? "bg-surface text-foreground shadow-2xs ring-1 ring-border"
                              : "text-muted-foreground hover:bg-surface/60 hover:text-foreground"
                          )}
                        >
                          <span className="inline-flex items-center gap-2">
                            <Icon className="h-3.5 w-3.5" />
                            {item.label}
                          </span>
                          {item.id === "connectors" && connectedCount > 0 && (
                            <span className="rounded-md bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
                              {connectedCount}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        {/* Right Content Pane */}
        <div className="min-w-0">
          {/* GENERAL TAB */}
          {activeTab === "general" && (
            <form onSubmit={handleSaveGeneral} className="space-y-6">
              <div className="border-b border-border pb-5">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  General
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Your public profile photo, name, and studio workspace
                  identity.
                </p>
              </div>

              {/* Profile Photo Card */}
              <section className="rounded-xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <UserAvatar
                      name={fullName || initialData.email}
                      seed={initialData.userId}
                      avatarUrl={avatarUrl || null}
                      size="xl"
                      className="h-14 w-14 text-base"
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        Profile photo
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Shown across tasks, Kanban cards, messages, and client
                        portals. JPG, PNG, or WebP up to 5 MB.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingAvatar}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition hover:bg-surface disabled:opacity-50 cursor-pointer"
                    >
                      {uploadingAvatar ? (
                        <LoadingState>Uploading…</LoadingState>
                      ) : (
                        <>
                          <Camera className="h-3.5 w-3.5 text-muted-foreground" />
                          <span>Upload photo</span>
                        </>
                      )}
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        disabled={uploadingAvatar}
                        onClick={handleRemoveAvatar}
                        className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-red-500 transition hover:bg-red-500/10 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 border-t border-border/70 pt-4">
                  <label
                    htmlFor="settings-avatar-url"
                    className="block text-[11px] font-medium text-muted-foreground"
                  >
                    Or paste an image URL
                  </label>
                  <input
                    id="settings-avatar-url"
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1.5 h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground transition focus:border-foreground/40 focus:outline-none"
                  />
                </div>
              </section>

              {/* Profile & Studio Details */}
              <section className="divide-y divide-border rounded-xl border border-border bg-card">
                <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="settings-full-name"
                      className="block text-xs font-medium text-foreground"
                    >
                      Full name
                    </label>
                    <input
                      id="settings-full-name"
                      type="text"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground transition focus:border-foreground/40 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="settings-email"
                      className="block text-xs font-medium text-foreground"
                    >
                      Email address
                    </label>
                    <input
                      id="settings-email"
                      type="email"
                      value={initialData.email}
                      disabled
                      className="h-9 w-full rounded-lg border border-border bg-surface/70 px-3 text-xs text-muted-foreground"
                    />
                  </div>
                </div>

                {initialData.isWorkspaceOwner && (
                  <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label
                        htmlFor="settings-studio-name"
                        className="block text-xs font-medium text-foreground"
                      >
                        Studio / Workspace name
                      </label>
                      <input
                        id="settings-studio-name"
                        type="text"
                        required
                        maxLength={120}
                        value={studioName}
                        onChange={(e) => setStudioName(e.target.value)}
                        placeholder="e.g. Northstar Design Studio"
                        className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground transition focus:border-foreground/40 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-foreground">
                        Primary craft / discipline
                      </label>
                      <Select
                        value={discipline || "__none__"}
                        onValueChange={(v) =>
                          setDiscipline(v === "__none__" ? "" : v)
                        }
                      >
                        <SelectTrigger className="h-9 w-full bg-background text-xs">
                          <SelectValue>
                            {discipline || "Select discipline"}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">
                            <span className="text-xs text-muted-foreground">
                              Not specified
                            </span>
                          </SelectItem>
                          {DISCIPLINES.map((d) => (
                            <SelectItem key={d} value={d}>
                              <span className="text-xs">{d}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-foreground">
                        Active client volume
                      </label>
                      <Select
                        value={clientVolume || "__none__"}
                        onValueChange={(v) =>
                          setClientVolume(v === "__none__" ? "" : v)
                        }
                      >
                        <SelectTrigger className="h-9 w-full bg-background text-xs">
                          <SelectValue>
                            {clientVolume || "Select volume"}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">
                            <span className="text-xs text-muted-foreground">
                              Not specified
                            </span>
                          </SelectItem>
                          {CLIENT_VOLUMES.map((v) => (
                            <SelectItem key={v} value={v}>
                              <span className="text-xs">{v}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </section>
            </form>
          )}

          {/* PREFERENCES TAB */}
          {activeTab === "preferences" && (
            <div className="space-y-6">
              <div className="border-b border-border pb-5">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  Preferences
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Personalize interface appearance, studio accent pigment, and
                  default workspace behavior.
                </p>
              </div>

              {/* Appearance */}
              <section className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-xs font-semibold tracking-tight text-foreground">
                  Appearance
                </h3>
                <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                  Choose how ShipDesk looks on your screen.
                </p>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <ThemePreviewCard
                    mode="light"
                    label="Light"
                    icon={<Sun className="h-3.5 w-3.5 text-amber-500" />}
                    active={theme === "light"}
                    onSelect={() => setTheme("light")}
                  />
                  <ThemePreviewCard
                    mode="dark"
                    label="Dark"
                    icon={<Moon className="h-3.5 w-3.5 text-blue-400" />}
                    active={theme === "dark"}
                    onSelect={() => setTheme("dark")}
                  />
                  <ThemePreviewCard
                    mode="system"
                    label="System"
                    icon={
                      <Monitor className="h-3.5 w-3.5 text-muted-foreground" />
                    }
                    active={theme === "system"}
                    onSelect={() => setTheme("system")}
                  />
                </div>
              </section>

              {/* Accent Pigment */}
              <section className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-xs font-semibold tracking-tight text-foreground">
                  Studio accent
                </h3>
                <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                  Applied to primary buttons, progress meters, and active
                  highlights.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {(Object.keys(ACCENT_MAP) as AccentColor[]).map((key) => {
                    const token = ACCENT_MAP[key];
                    const active = accentColor === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleAccentChange(key)}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition cursor-pointer",
                          active
                            ? "border-foreground bg-surface shadow-2xs"
                            : "border-border bg-background hover:border-foreground/30"
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={cn(
                              "h-3.5 w-3.5 rounded-full ring-1 ring-black/10 dark:ring-white/15",
                              token.swatch
                            )}
                          />
                          <span className="text-xs font-medium text-foreground">
                            {token.label}
                          </span>
                        </span>
                        {active && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-foreground" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Workspace Defaults with Visual Illustrations */}
              <section className="divide-y divide-border rounded-xl border border-border bg-card">
                {/* Default tasks view (visual cards) */}
                <div className="p-5">
                  <p className="text-xs font-semibold tracking-tight text-foreground">
                    Default tasks view
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                    Which layout opens first when you visit a project&apos;s
                    Tasks tab.
                  </p>
                  <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <TaskViewPreviewCard
                      mode="timeline"
                      label="Timeline"
                      active={preferences.defaultTasksView === "timeline"}
                      onSelect={() =>
                        handlePreferencePatch({ defaultTasksView: "timeline" })
                      }
                    />
                    <TaskViewPreviewCard
                      mode="board"
                      label="Board"
                      active={preferences.defaultTasksView === "board"}
                      onSelect={() =>
                        handlePreferencePatch({ defaultTasksView: "board" })
                      }
                    />
                    <TaskViewPreviewCard
                      mode="list"
                      label="List"
                      active={preferences.defaultTasksView === "list"}
                      onSelect={() =>
                        handlePreferencePatch({ defaultTasksView: "list" })
                      }
                    />
                  </div>
                </div>

                {/* Default task grouping with live pill schematic */}
                <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 sm:flex-nowrap">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground">
                      Default task grouping
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                      How deliverables are grouped across Timeline, Board, and
                      List.
                    </p>
                    <GroupingMiniPreview
                      groupBy={preferences.defaultTasksGroupBy}
                    />
                  </div>
                  <div className="shrink-0">
                    <Select
                      value={preferences.defaultTasksGroupBy}
                      onValueChange={(v) =>
                        handlePreferencePatch({
                          defaultTasksGroupBy:
                            v as UserPreferences["defaultTasksGroupBy"],
                        })
                      }
                    >
                      <SelectTrigger
                        size="sm"
                        className="w-36 bg-background text-xs"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent align="end">
                        {TASK_GROUP_BY_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Week starts on with mini calendar header preview */}
                <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 sm:flex-nowrap">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground">
                      Week starts on
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                      Used by the Timeline calendar axis and date pickers.
                    </p>
                    <div className="mt-2.5 inline-grid grid-cols-7 gap-1 rounded-md border border-border/80 bg-surface px-2 py-1 font-mono text-[10px]">
                      {(preferences.weekStartsOn === 1
                        ? ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
                        : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
                      ).map((day, i) => (
                        <span
                          key={day}
                          className={cn(
                            "px-1 text-center",
                            i === 0
                              ? "font-semibold text-foreground"
                              : "text-muted-foreground"
                          )}
                        >
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <div className="inline-flex rounded-lg border border-border bg-surface/60 p-0.5">
                      {(
                        [
                          { value: 0, label: "Sunday" },
                          { value: 1, label: "Monday" },
                        ] as const
                      ).map((opt) => {
                        const active = preferences.weekStartsOn === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              handlePreferencePatch({ weekStartsOn: opt.value })
                            }
                            className={cn(
                              "rounded-md px-2.5 py-1 text-xs font-medium transition cursor-pointer",
                              active
                                ? "bg-background text-foreground shadow-2xs"
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Compact interface density with live spacing illustration */}
                <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:flex-nowrap">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-foreground">
                      Compact interface density
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                      Tighter row spacing for power users managing large task
                      lists.
                    </p>
                    <div className="mt-2.5 max-w-[220px] rounded-md border border-border/80 bg-surface p-1.5">
                      <div
                        className={cn(
                          "flex flex-col transition-all duration-200",
                          preferences.compactMode ? "gap-1" : "gap-2"
                        )}
                      >
                        <div
                          className={cn(
                            "flex items-center gap-1.5 rounded bg-background px-1.5 transition-all duration-200",
                            preferences.compactMode ? "py-1" : "py-1.5"
                          )}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                          <span className="h-1.5 w-20 rounded bg-foreground/30" />
                        </div>
                        <div
                          className={cn(
                            "flex items-center gap-1.5 rounded bg-background px-1.5 transition-all duration-200",
                            preferences.compactMode ? "py-1" : "py-1.5"
                          )}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          <span className="h-1.5 w-16 rounded bg-foreground/30" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <Switch
                      checked={preferences.compactMode}
                      aria-label="Compact interface density"
                      onCheckedChange={(checked) =>
                        handlePreferencePatch({ compactMode: checked })
                      }
                    />
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === "notifications" && (
            <div className="space-y-6">
              <div className="border-b border-border pb-5">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  Notifications
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Stay informed on client replies and task movement without
                  noisy interruptions.
                </p>
              </div>

              <section className="divide-y divide-border rounded-xl border border-border bg-card">
                <GroupedSettingRow
                  title="Task assignments"
                  description="Notify me when a task is assigned to me or reassigned."
                  control={
                    <Switch
                      checked={preferences.notifications.taskAssigned}
                      onCheckedChange={(v) =>
                        handleNotificationToggle("taskAssigned", v)
                      }
                    />
                  }
                />
                <GroupedSettingRow
                  title="Task status updates"
                  description="Notify me when a client or teammate moves a task to Review or Done."
                  control={
                    <Switch
                      checked={preferences.notifications.taskStatusChanged}
                      onCheckedChange={(v) =>
                        handleNotificationToggle("taskStatusChanged", v)
                      }
                    />
                  }
                />
                <GroupedSettingRow
                  title="Client messages"
                  description="Real-time alerts when a client sends a new message in a workspace."
                  control={
                    <Switch
                      checked={preferences.notifications.clientMessages}
                      onCheckedChange={(v) =>
                        handleNotificationToggle("clientMessages", v)
                      }
                    />
                  }
                />
                <GroupedSettingRow
                  title="File uploads"
                  description="Notify me when new deliverables or briefs are uploaded."
                  control={
                    <Switch
                      checked={preferences.notifications.fileUploads}
                      onCheckedChange={(v) =>
                        handleNotificationToggle("fileUploads", v)
                      }
                    />
                  }
                />
              </section>

              <section className="divide-y divide-border rounded-xl border border-border bg-card">
                <GroupedSettingRow
                  title="Morning studio digest"
                  description="One calm daily summary of due tasks and unread client messages."
                  control={
                    <Switch
                      checked={preferences.notifications.dailyDigest}
                      onCheckedChange={(v) =>
                        handleNotificationToggle("dailyDigest", v)
                      }
                    />
                  }
                />
                <GroupedSettingRow
                  title="Subtle UI sound cues"
                  description="Play soft feedback sounds on task completion and incoming messages."
                  control={
                    <Switch
                      checked={preferences.notifications.soundCues}
                      onCheckedChange={(v) => {
                        setSoundCuesEnabled(v);
                        if (v) playUiTick(true);
                        handleNotificationToggle("soundCues", v);
                      }}
                    />
                  }
                />
                <GroupedSettingRow
                  title="Email delivery test"
                  description={`Send a branded test notification to ${initialData.email} via Resend.`}
                  control={
                    <button
                      type="button"
                      disabled={sendingTestEmail}
                      onClick={handleSendTestEmail}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition hover:bg-surface disabled:opacity-50 cursor-pointer"
                    >
                      {sendingTestEmail ? (
                        <LoadingState>Sending…</LoadingState>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5 text-muted-foreground" />
                          <span>Send test email</span>
                        </>
                      )}
                    </button>
                  }
                />
              </section>
            </div>
          )}

          {/* CONNECTORS TAB */}
          {activeTab === "connectors" && (
            <ConnectorsPanel
              connectors={connectors}
              isWorkspaceOwner={initialData.isWorkspaceOwner}
              onConnectorsChange={setConnectors}
              onToast={showToast}
            />
          )}

          {/* SECURITY & DATA TAB */}
          {activeTab === "security" && (
            <div className="space-y-6">
              <div className="border-b border-border pb-5">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  Security &amp; Data
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Authentication details, onboarding wizard, and portable
                  settings export.
                </p>
              </div>

              <section className="divide-y divide-border rounded-xl border border-border bg-card">
                <GroupedSettingRow
                  title="Password & Sign-in"
                  description={`Signed in as ${initialData.email}. Send a password reset link anytime.`}
                  control={
                    <Link
                      href="/forgot-password"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition hover:bg-surface"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-muted-foreground" />
                      Reset password
                    </Link>
                  }
                />

                <GroupedSettingRow
                  title="Studio Setup Wizard"
                  description="Re-open the guided onboarding flow to reconfigure studio defaults."
                  control={
                    <Link
                      href="/onboarding"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition hover:bg-surface"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                      Re-open Setup
                    </Link>
                  }
                />

                <GroupedSettingRow
                  title="Export settings snapshot"
                  description="Download your profile, preferences, and connector config as JSON."
                  control={
                    <button
                      type="button"
                      onClick={handleExportSnapshot}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition hover:bg-surface cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5 text-muted-foreground" />
                      Export JSON
                    </button>
                  }
                />
              </section>
            </div>
          )}
        </div>
      </div>

      {/* Floating Unsaved Changes Bar (General Tab) */}
      <AnimatePresence>
        {activeTab === "general" && isGeneralDirty && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-5 bottom-5 left-5 z-40 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-2xl backdrop-blur-md"
          >
            <span className="text-xs font-medium text-foreground">
              You have unsaved changes
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={savingGeneral}
                onClick={handleResetGeneral}
                className="inline-flex h-8 items-center rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition hover:bg-surface disabled:opacity-50 cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                disabled={savingGeneral || !fullName.trim()}
                onClick={() => handleSaveGeneral()}
                className="inline-flex h-8 min-w-[104px] items-center justify-center rounded-lg bg-foreground px-3.5 text-xs font-medium text-background transition hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {savingGeneral ? (
                  <LoadingState>Saving…</LoadingState>
                ) : (
                  "Save changes"
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <StudioToast toast={toast} accentColor={accentColor} />
    </div>
  );
}
