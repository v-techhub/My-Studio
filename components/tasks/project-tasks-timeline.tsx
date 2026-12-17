"use client";

import * as React from "react";
import { addDays, format, type Locale } from "date-fns";
import { ar, de, es, fr, ja } from "date-fns/locale";
import { RotateCcwIcon, SettingsIcon } from "lucide-react";
import { Gantt, type GanttApi } from "@/components/reui/gantt/gantt";
import type { GanttI18nOverrides } from "@/components/reui/gantt/gantt-i18n";
import { GanttNav, GanttToolbar } from "@/components/reui/gantt/gantt-nav";
import type {
  GanttEvent,
  GanttInteractions,
  GanttProposedUpdate,
  GanttResource,
  GanttSlotDraft,
} from "@/components/reui/gantt/gantt-types";
import { GanttView } from "@/components/reui/gantt/gantt-view";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ProjectMemberProfile } from "@/lib/dal/projects";
import type { ProjectTaskItem } from "@/lib/dal/tasks";
import { groupTasks, type TaskGroupBy } from "@/lib/tasks/grouping";
import type { ProjectMemberRole, TaskStatus } from "@/types/database";

interface TimelineLocale {
  id: string;
  label: string;
  locale: Locale | undefined;
  dir: "ltr" | "rtl";
  i18n: GanttI18nOverrides | undefined;
}

const LOCALES: TimelineLocale[] = [
  {
    id: "en",
    label: "English",
    locale: undefined,
    dir: "ltr",
    i18n: undefined,
  },
  {
    id: "de",
    label: "Deutsch",
    locale: de,
    dir: "ltr",
    i18n: {
      labels: {
        today: "Heute",
        scheduleHint: "Zum Planen klicken",
        reorder: "Neu anordnen",
        scales: {
          day: "Tag",
          week: "Woche",
          month: "Monat",
          quarter: "Quartal",
          year: "Jahr",
        },
      },
    },
  },
  {
    id: "fr",
    label: "Français",
    locale: fr,
    dir: "ltr",
    i18n: {
      labels: {
        today: "Aujourd'hui",
        scheduleHint: "Cliquer pour planifier",
        reorder: "Réorganiser",
        scales: {
          day: "Jour",
          week: "Semaine",
          month: "Mois",
          quarter: "Trimestre",
          year: "Année",
        },
      },
    },
  },
  {
    id: "es",
    label: "Español",
    locale: es,
    dir: "ltr",
    i18n: {
      labels: {
        today: "Hoy",
        scheduleHint: "Clic para programar",
        reorder: "Reordenar",
        scales: {
          day: "Día",
          week: "Semana",
          month: "Mes",
          quarter: "Trimestre",
          year: "Año",
        },
      },
    },
  },
  {
    id: "ja",
    label: "日本語",
    locale: ja,
    dir: "ltr",
    i18n: {
      labels: {
        today: "今日",
        scheduleHint: "クリックして予定を追加",
        reorder: "並べ替え",
        scales: {
          day: "日",
          week: "週",
          month: "月",
          quarter: "四半期",
          year: "年",
        },
      },
    },
  },
  {
    id: "ar",
    label: "العربية",
    locale: ar,
    dir: "rtl",
    i18n: {
      labels: {
        today: "اليوم",
        scheduleHint: "انقر لإضافة جدول",
        reorder: "إعادة ترتيب",
        scales: {
          day: "يوم",
          week: "أسبوع",
          month: "شهر",
          quarter: "ربع سنوي",
          year: "سنة",
        },
      },
    },
  },
];

const TIME_ZONES: Array<{ id: string; label: string; value?: string }> = [
  { id: "local", label: "Browser" },
  { id: "ny", label: "New York", value: "America/New_York" },
  { id: "london", label: "London", value: "Europe/London" },
  { id: "tokyo", label: "Tokyo", value: "Asia/Tokyo" },
  { id: "kolkata", label: "Kolkata", value: "Asia/Kolkata" },
];

const SETTINGS_DEFAULTS = {
  rowCheckboxes: true,
  summaryBars: true,
  zoomControl: true,
  offscreenIndicators: true,
  infiniteScroll: true,
  nowIndicator: true,
  offDays: false,
  dragCreate: true,
  displayScheduleHint: true,
  barLabel: "inside" as "inside" | "outside" | "auto",
  timelineLines: "vertical" as "vertical" | "both" | "none",
  interactions: { drag: true, resize: true, selectSlot: true },
  localeId: "en",
  timeZoneId: "local",
};

const STATUS_BAR_COLORS: Record<TaskStatus, string> = {
  done: "var(--color-emerald-500)",
  in_progress: "var(--color-blue-500)",
  in_review: "var(--color-violet-500)",
  todo: "var(--color-sky-500)",
};

const STATUS_PROGRESS: Record<TaskStatus, number | undefined> = {
  todo: undefined,
  in_progress: 45,
  in_review: 80,
  done: 100,
};

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function toIsoDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

function resolveTaskRange(
  task: ProjectTaskItem
): { start: Date; end: Date } | null {
  const startRaw = task.start_date ? parseIsoDate(task.start_date) : null;
  const dueRaw = task.due_date ? parseIsoDate(task.due_date) : null;

  if (startRaw && dueRaw) {
    const safeDue = dueRaw < startRaw ? startRaw : dueRaw;
    return { start: startRaw, end: addDays(safeDue, 1) };
  }
  if (dueRaw) {
    return { start: addDays(dueRaw, -2), end: addDays(dueRaw, 1) };
  }
  if (startRaw) {
    return { start: startRaw, end: addDays(startRaw, 3) };
  }
  return null;
}

function SettingSwitch({
  id,
  label,
  checked,
  disabled,
  onCheckedChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
    </div>
  );
}

function SettingRadio({
  id,
  value,
  label,
}: {
  id: string;
  value: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 py-0.5">
      <RadioGroupItem value={value} id={id} />
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
    </div>
  );
}

function SettingSelect({
  id,
  label,
  value,
  options,
  onValueChange,
}: {
  id: string;
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onValueChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id={id} size="sm" className="w-36">
          <SelectValue>
            {options.find((option) => option.value === value)?.label}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

interface SettingsMenuProps {
  isOwner: boolean;
  rowCheckboxes: boolean;
  onRowCheckboxesChange: (value: boolean) => void;
  summaryBars: boolean;
  onSummaryBarsChange: (value: boolean) => void;
  zoomControl: boolean;
  onZoomControlChange: (value: boolean) => void;
  offscreenIndicators: boolean;
  onOffscreenIndicatorsChange: (value: boolean) => void;
  infiniteScroll: boolean;
  onInfiniteScrollChange: (value: boolean) => void;
  nowIndicator: boolean;
  onNowIndicatorChange: (value: boolean) => void;
  offDays: boolean;
  onOffDaysChange: (value: boolean) => void;
  dragCreate: boolean;
  onDragCreateChange: (value: boolean) => void;
  displayScheduleHint: boolean;
  onDisplayScheduleHintChange: (value: boolean) => void;
  barLabel: "inside" | "outside" | "auto";
  onBarLabelChange: (value: "inside" | "outside" | "auto") => void;
  timelineLines: "vertical" | "both" | "none";
  onTimelineLinesChange: (value: "vertical" | "both" | "none") => void;
  interactions: GanttInteractions;
  onInteractionsChange: (value: GanttInteractions) => void;
  localeId: string;
  onLocaleChange: (value: string) => void;
  timeZoneId: string;
  onTimeZoneChange: (value: string) => void;
  onReset: () => void;
}

function SettingsMenu({
  isOwner,
  rowCheckboxes,
  onRowCheckboxesChange,
  summaryBars,
  onSummaryBarsChange,
  zoomControl,
  onZoomControlChange,
  offscreenIndicators,
  onOffscreenIndicatorsChange,
  infiniteScroll,
  onInfiniteScrollChange,
  nowIndicator,
  onNowIndicatorChange,
  offDays,
  onOffDaysChange,
  dragCreate,
  onDragCreateChange,
  displayScheduleHint,
  onDisplayScheduleHintChange,
  barLabel,
  onBarLabelChange,
  timelineLines,
  onTimelineLinesChange,
  interactions,
  onInteractionsChange,
  localeId,
  onLocaleChange,
  timeZoneId,
  onTimeZoneChange,
  onReset,
}: SettingsMenuProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <SettingsIcon className="size-4" aria-hidden="true" />
          Settings
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <Tabs defaultValue="display">
          <div className="border-b p-2">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="display">Display</TabsTrigger>
              <TabsTrigger value="behavior">Behavior</TabsTrigger>
              <TabsTrigger value="style">Style</TabsTrigger>
              <TabsTrigger value="region">Region</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="display" className="space-y-0.5 p-3">
            <SettingSwitch
              id="gantt-row-checkboxes"
              label="Row checkboxes"
              checked={rowCheckboxes}
              onCheckedChange={onRowCheckboxesChange}
            />
            <SettingSwitch
              id="gantt-summary-bars"
              label="Summary bars"
              checked={summaryBars}
              onCheckedChange={onSummaryBarsChange}
            />
            <SettingSwitch
              id="gantt-zoom-control"
              label="Zoom control"
              checked={zoomControl}
              onCheckedChange={onZoomControlChange}
            />
            <SettingSwitch
              id="gantt-offscreen-chips"
              label="Off-screen chips"
              checked={offscreenIndicators}
              onCheckedChange={onOffscreenIndicatorsChange}
            />
            <SettingSwitch
              id="gantt-infinite-scroll"
              label="Infinite scroll"
              checked={infiniteScroll}
              onCheckedChange={onInfiniteScrollChange}
            />
            <SettingSwitch
              id="gantt-now-indicator"
              label="Now indicator"
              checked={nowIndicator}
              onCheckedChange={onNowIndicatorChange}
            />
            <SettingSwitch
              id="gantt-off-days"
              label="Mark off days"
              checked={offDays}
              onCheckedChange={onOffDaysChange}
            />
          </TabsContent>
          <TabsContent value="behavior" className="space-y-0.5 p-3">
            <SettingSwitch
              id="gantt-drag"
              label="Drag to move"
              checked={isOwner && interactions.drag}
              disabled={!isOwner}
              onCheckedChange={(checked) =>
                onInteractionsChange({ ...interactions, drag: checked })
              }
            />
            <SettingSwitch
              id="gantt-resize"
              label="Resize"
              checked={isOwner && interactions.resize}
              disabled={!isOwner}
              onCheckedChange={(checked) =>
                onInteractionsChange({ ...interactions, resize: checked })
              }
            />
            <SettingSwitch
              id="gantt-select-slot"
              label="Select slot"
              checked={isOwner && interactions.selectSlot}
              disabled={!isOwner}
              onCheckedChange={(checked) =>
                onInteractionsChange({ ...interactions, selectSlot: checked })
              }
            />
            <SettingSwitch
              id="gantt-drag-create"
              label="Drag to create"
              checked={isOwner && dragCreate}
              disabled={!isOwner}
              onCheckedChange={onDragCreateChange}
            />
            <SettingSwitch
              id="gantt-schedule-hint"
              label="Schedule hint"
              checked={isOwner && displayScheduleHint}
              disabled={!isOwner}
              onCheckedChange={onDisplayScheduleHintChange}
            />
          </TabsContent>
          <TabsContent value="style" className="space-y-4 p-3">
            <div className="space-y-1.5">
              <div className="text-muted-foreground text-xs font-medium">
                Bar label
              </div>
              <RadioGroup
                value={barLabel}
                onValueChange={(value) =>
                  onBarLabelChange(value as "inside" | "outside" | "auto")
                }
              >
                <SettingRadio
                  id="gantt-label-inside"
                  value="inside"
                  label="Inside"
                />
                <SettingRadio
                  id="gantt-label-outside"
                  value="outside"
                  label="Outside"
                />
                <SettingRadio
                  id="gantt-label-auto"
                  value="auto"
                  label="Auto"
                />
              </RadioGroup>
            </div>
            <div className="space-y-1.5">
              <div className="text-muted-foreground text-xs font-medium">
                Grid lines
              </div>
              <RadioGroup
                value={timelineLines}
                onValueChange={(value) =>
                  onTimelineLinesChange(value as "vertical" | "both" | "none")
                }
              >
                <SettingRadio
                  id="gantt-lines-vertical"
                  value="vertical"
                  label="Vertical"
                />
                <SettingRadio
                  id="gantt-lines-both"
                  value="both"
                  label="Both"
                />
                <SettingRadio
                  id="gantt-lines-none"
                  value="none"
                  label="None"
                />
              </RadioGroup>
            </div>
          </TabsContent>
          <TabsContent value="region" className="space-y-2 p-3">
            <SettingSelect
              id="gantt-language"
              label="Language"
              value={localeId}
              options={LOCALES.map((entry) => ({
                value: entry.id,
                label: entry.label,
              }))}
              onValueChange={onLocaleChange}
            />
            <SettingSelect
              id="gantt-timezone"
              label="Time zone"
              value={timeZoneId}
              options={TIME_ZONES.map((entry) => ({
                value: entry.id,
                label: entry.label,
              }))}
              onValueChange={onTimeZoneChange}
            />
            <p className="text-muted-foreground text-xs leading-relaxed">
              Language switches the date-fns locale, the scale names, and the
              week start. Time zone re-anchors every bar. Arabic also flips the
              chart to right-to-left.
            </p>
          </TabsContent>
        </Tabs>
        <div className="border-t p-2">
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={onReset}
          >
            <RotateCcwIcon className="size-3.5" aria-hidden="true" />
            Reset to defaults
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function ProjectTasksTimeline({
  tasks,
  members,
  groupBy,
  customPhases,
  myRole,
  onSelectTask,
  onCreateTask,
  onScheduleChange,
}: {
  tasks: ProjectTaskItem[];
  members: ProjectMemberProfile[];
  groupBy: TaskGroupBy;
  customPhases: string[];
  myRole: ProjectMemberRole;
  onSelectTask: (task: ProjectTaskItem) => void;
  onCreateTask: () => void;
  onScheduleChange: (
    task: ProjectTaskItem,
    startDate: string,
    dueDate: string
  ) => void;
}) {
  const isOwner = myRole === "owner";
  const apiRef = React.useRef<GanttApi<ProjectTaskItem> | null>(null);

  const [rowCheckboxes, setRowCheckboxes] = React.useState(
    SETTINGS_DEFAULTS.rowCheckboxes
  );
  const [summaryBars, setSummaryBars] = React.useState(
    SETTINGS_DEFAULTS.summaryBars
  );
  const [zoomControl, setZoomControl] = React.useState(
    SETTINGS_DEFAULTS.zoomControl
  );
  const [offscreenIndicators, setOffscreenIndicators] = React.useState(
    SETTINGS_DEFAULTS.offscreenIndicators
  );
  const [infiniteScroll, setInfiniteScroll] = React.useState(
    SETTINGS_DEFAULTS.infiniteScroll
  );
  const [nowIndicator, setNowIndicator] = React.useState(
    SETTINGS_DEFAULTS.nowIndicator
  );
  const [offDays, setOffDays] = React.useState(SETTINGS_DEFAULTS.offDays);
  const [dragCreate, setDragCreate] = React.useState(
    SETTINGS_DEFAULTS.dragCreate
  );
  const [displayScheduleHint, setDisplayScheduleHint] = React.useState(
    SETTINGS_DEFAULTS.displayScheduleHint
  );
  const [barLabel, setBarLabel] = React.useState<"inside" | "outside" | "auto">(
    SETTINGS_DEFAULTS.barLabel
  );
  const [timelineLines, setTimelineLines] = React.useState<
    "vertical" | "both" | "none"
  >(SETTINGS_DEFAULTS.timelineLines);
  const [interactions, setInteractions] = React.useState<GanttInteractions>(
    SETTINGS_DEFAULTS.interactions
  );
  const [localeId, setLocaleId] = React.useState(SETTINGS_DEFAULTS.localeId);
  const [timeZoneId, setTimeZoneId] = React.useState(
    SETTINGS_DEFAULTS.timeZoneId
  );

  const activeLocale =
    LOCALES.find((entry) => entry.id === localeId) ?? LOCALES[0];
  const activeTimeZone =
    TIME_ZONES.find((entry) => entry.id === timeZoneId) ?? TIME_ZONES[0];

  const resetSettings = () => {
    setRowCheckboxes(SETTINGS_DEFAULTS.rowCheckboxes);
    setSummaryBars(SETTINGS_DEFAULTS.summaryBars);
    setZoomControl(SETTINGS_DEFAULTS.zoomControl);
    setOffscreenIndicators(SETTINGS_DEFAULTS.offscreenIndicators);
    setInfiniteScroll(SETTINGS_DEFAULTS.infiniteScroll);
    setNowIndicator(SETTINGS_DEFAULTS.nowIndicator);
    setOffDays(SETTINGS_DEFAULTS.offDays);
    setDragCreate(SETTINGS_DEFAULTS.dragCreate);
    setDisplayScheduleHint(SETTINGS_DEFAULTS.displayScheduleHint);
    setBarLabel(SETTINGS_DEFAULTS.barLabel);
    setTimelineLines(SETTINGS_DEFAULTS.timelineLines);
    setInteractions(SETTINGS_DEFAULTS.interactions);
    setLocaleId(SETTINGS_DEFAULTS.localeId);
    setTimeZoneId(SETTINGS_DEFAULTS.timeZoneId);
  };

  const taskById = React.useMemo(() => {
    const map = new Map<string, ProjectTaskItem>();
    for (const t of tasks) map.set(t.id, t);
    return map;
  }, [tasks]);

  // Build Gantt tree rows dynamically from the active Group by mode
  const resources = React.useMemo<GanttResource[]>(() => {
    if (groupBy === "none") {
      return [...tasks]
        .sort((a, b) => a.position - b.position)
        .map((t) => ({ id: t.id, title: t.title }));
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    const buckets = groupTasks(tasks, groupBy, members, todayIso, {
      customPhases,
    });
    return buckets.map((bucket) => ({
      id: `group:${bucket.id}`,
      title: bucket.label,
      children: bucket.items.map((t) => ({
        id: t.id,
        title: t.title,
      })),
    }));
  }, [tasks, groupBy, members, customPhases]);

  // Convert scheduled tasks into Gantt bars; unscheduled tasks stay empty rows
  // that owners can click/drag to schedule directly on the timeline.
  const events = React.useMemo<GanttEvent<ProjectTaskItem>[]>(() => {
    const bars: GanttEvent<ProjectTaskItem>[] = [];
    for (const task of tasks) {
      const range = resolveTaskRange(task);
      if (!range) continue;
      bars.push({
        id: task.id,
        resourceId: task.id,
        title: task.title,
        start: range.start,
        end: range.end,
        allDay: true,
        color: task.isOverdue
          ? "var(--color-amber-500)"
          : STATUS_BAR_COLORS[task.status],
        progress: STATUS_PROGRESS[task.status],
        readOnly: !isOwner,
        data: task,
      });
    }
    return bars;
  }, [tasks, isOwner]);

  const effectiveInteractions = React.useMemo<GanttInteractions>(
    () =>
      isOwner
        ? interactions
        : { drag: false, resize: false, selectSlot: false },
    [isOwner, interactions]
  );

  const handleEventUpdate = React.useCallback(
    (update: GanttProposedUpdate<ProjectTaskItem>) => {
      if (!isOwner) return false;
      const task = update.event.data ?? taskById.get(update.event.id);
      if (!task) return false;

      const startIso = toIsoDate(update.start);
      const inclusiveEnd = addDays(update.end, -1);
      const dueIso =
        inclusiveEnd < update.start ? startIso : toIsoDate(inclusiveEnd);

      onScheduleChange(task, startIso, dueIso);
    },
    [isOwner, taskById, onScheduleChange]
  );

  // Unscheduled rows accept one schedule via hover hint click or drag-create
  const canSelectSlot = React.useCallback(
    (slot: GanttSlotDraft) =>
      isOwner &&
      !!slot.resourceId &&
      taskById.has(slot.resourceId) &&
      !(apiRef.current?.getEvents() ?? []).some(
        (event) => event.resourceId === slot.resourceId
      ),
    [isOwner, taskById]
  );

  const handleSelectSlot = React.useCallback(
    (slot: GanttSlotDraft) => {
      if (!isOwner || !slot.resourceId) return;
      const task = taskById.get(slot.resourceId);
      if (!task) return;

      const startIso = toIsoDate(slot.start);
      const inclusiveEnd = addDays(slot.end, -1);
      const dueIso =
        inclusiveEnd < slot.start ? startIso : toIsoDate(inclusiveEnd);

      onScheduleChange(task, startIso, dueIso);
    },
    [isOwner, taskById, onScheduleChange]
  );

  return (
    <div className="mt-5 min-w-0 w-full" dir={activeLocale.dir}>
      <Card className="min-w-0 w-full overflow-hidden py-0">
        <CardContent className="min-w-0 p-0">
          <Gantt<ProjectTaskItem>
            events={events}
            resources={resources}
            defaultScale="month"
            apiRef={apiRef}
            locale={activeLocale.locale}
            i18n={activeLocale.i18n}
            timeZone={activeTimeZone.value}
            treePanel={{ width: 200 }}
            rowCheckboxes={rowCheckboxes}
            summaryBars={summaryBars}
            zoomControl={zoomControl}
            offscreenIndicators={offscreenIndicators}
            infiniteScroll={infiniteScroll}
            nowIndicator={nowIndicator}
            offDays={offDays}
            dragCreate={isOwner && dragCreate}
            displayScheduleHint={isOwner && displayScheduleHint}
            displayCreateTaskHint={isOwner}
            canCreateTask={() => isOwner}
            onCreateTask={() => {
              if (isOwner) onCreateTask();
            }}
            barLabel={barLabel}
            timelineLines={timelineLines}
            interactions={effectiveInteractions}
            onInteractionsChange={(next) => {
              if (isOwner) setInteractions(next);
            }}
            canSelectSlot={canSelectSlot}
            onSelectSlot={handleSelectSlot}
            onEventUpdate={handleEventUpdate}
            onEventClick={(occ) => {
              const task = occ.event.data ?? taskById.get(occ.eventId);
              if (task) onSelectTask(task);
            }}
            onResourceClick={(ctx) => {
              const task = taskById.get(ctx.resource.id);
              if (task) onSelectTask(task);
            }}
            className="h-[520px] w-full"
          >
            <div className="flex flex-wrap items-center gap-2 border-b pe-3">
              <GanttNav className="min-w-0 flex-1 border-b-0" />
              <GanttToolbar>
                <SettingsMenu
                  isOwner={isOwner}
                  rowCheckboxes={rowCheckboxes}
                  onRowCheckboxesChange={setRowCheckboxes}
                  summaryBars={summaryBars}
                  onSummaryBarsChange={setSummaryBars}
                  zoomControl={zoomControl}
                  onZoomControlChange={setZoomControl}
                  offscreenIndicators={offscreenIndicators}
                  onOffscreenIndicatorsChange={setOffscreenIndicators}
                  infiniteScroll={infiniteScroll}
                  onInfiniteScrollChange={setInfiniteScroll}
                  nowIndicator={nowIndicator}
                  onNowIndicatorChange={setNowIndicator}
                  offDays={offDays}
                  onOffDaysChange={setOffDays}
                  dragCreate={dragCreate}
                  onDragCreateChange={setDragCreate}
                  displayScheduleHint={displayScheduleHint}
                  onDisplayScheduleHintChange={setDisplayScheduleHint}
                  barLabel={barLabel}
                  onBarLabelChange={setBarLabel}
                  timelineLines={timelineLines}
                  onTimelineLinesChange={setTimelineLines}
                  interactions={effectiveInteractions}
                  onInteractionsChange={setInteractions}
                  localeId={localeId}
                  onLocaleChange={setLocaleId}
                  timeZoneId={timeZoneId}
                  onTimeZoneChange={setTimeZoneId}
                  onReset={resetSettings}
                />
              </GanttToolbar>
            </div>
            <GanttView />
          </Gantt>
        </CardContent>
      </Card>
    </div>
  );
}
