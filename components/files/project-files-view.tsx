"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  UploadCloud,
  Download,
  Trash2,
  FileText,
  Image as ImageIcon,
  FileArchive,
  FileCode2,
  File,
  Search,
  Loader2,
  FolderLock,
  ShieldCheck,
  LayoutGrid,
  List,
  Layers,
  ArrowUpDown,
  ChevronDown,
  Hash,
  Check,
  FolderOpen,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  createFileDownloadUrlAction,
  deleteFileAction,
  recordFileMetadataAction,
} from "@/features/files/actions";
import { StudioToast, useStudioToast } from "@/components/ui/studio-toast";
import { UserAvatar } from "@/components/ui/user-avatar";
import { resolveAccent } from "@/lib/accent";
import type { ProjectFileItem } from "@/lib/dal/files";
import type { ProjectMemberRole } from "@/types/database";
import { cn } from "@/lib/utils";

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

type FileCategory = "all" | "images" | "documents" | "design" | "archives" | "other";
type FileGroupBy = "type" | "uploader" | "date" | "none";
type FileSortBy = "newest" | "oldest" | "name" | "size";
type FileLayoutMode = "list" | "grid";

interface UploadingItem {
  id: string;
  name: string;
  size: number;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value >= 10 || unit === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[unit]}`;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "file";
}

function getFileExtension(name: string): string {
  const parts = name.split(".");
  if (parts.length < 2) return "FILE";
  return parts[parts.length - 1].toUpperCase().slice(0, 5);
}

function classifyMime(mime: string, name: string): Exclude<FileCategory, "all"> {
  const m = mime.toLowerCase();
  const ext = name.split(".").pop()?.toLowerCase() ?? "";

  if (m.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif", "svg", "avif"].includes(ext)) {
    return "images";
  }
  if (
    m.includes("pdf") ||
    m.includes("document") ||
    m.includes("word") ||
    m.includes("spreadsheet") ||
    m.includes("presentation") ||
    m.startsWith("text/") ||
    ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "md", "csv"].includes(ext)
  ) {
    return "documents";
  }
  if (
    ["fig", "sketch", "xd", "psd", "ai", "json", "ts", "tsx", "js", "jsx", "css", "html"].includes(ext)
  ) {
    return "design";
  }
  if (m.includes("zip") || m.includes("archive") || ["zip", "rar", "7z", "tar", "gz"].includes(ext)) {
    return "archives";
  }
  return "other";
}

const CATEGORY_META: Record<
  Exclude<FileCategory, "all">,
  { label: string; tint: string; iconColor: string }
> = {
  images: {
    label: "Images & Media",
    tint: "bg-sky-500/10 border-sky-500/20",
    iconColor: "text-sky-500",
  },
  documents: {
    label: "Documents & Briefs",
    tint: "bg-blue-500/10 border-blue-500/20",
    iconColor: "text-blue-500",
  },
  design: {
    label: "Design & Code",
    tint: "bg-violet-500/10 border-violet-500/20",
    iconColor: "text-violet-500",
  },
  archives: {
    label: "Archives & Bundles",
    tint: "bg-amber-500/10 border-amber-500/20",
    iconColor: "text-amber-500",
  },
  other: {
    label: "Other Files",
    tint: "bg-muted/80 border-border",
    iconColor: "text-muted-foreground",
  },
};

function getFileIcon(mime: string, name: string) {
  const cat = classifyMime(mime, name);
  if (cat === "images") return ImageIcon;
  if (cat === "documents") return FileText;
  if (cat === "design") return FileCode2;
  if (cat === "archives") return FileArchive;
  return File;
}

function getDateBucket(iso: string): { key: string; label: string; order: number } {
  const dt = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - dt.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0 && dt.getDate() === now.getDate()) {
    return { key: "today", label: "Today", order: 0 };
  }
  if (diffDays <= 7) {
    return { key: "week", label: "Past 7 days", order: 1 };
  }
  if (diffDays <= 30) {
    return { key: "month", label: "Past 30 days", order: 2 };
  }
  return { key: "older", label: "Earlier", order: 3 };
}

interface FileGroupBucket {
  key: string;
  label: string;
  files: ProjectFileItem[];
  uploader?: { id: string; name: string; avatarUrl: string | null };
  category?: Exclude<FileCategory, "all">;
}

export function ProjectFilesView({
  projectId,
  myRole,
  currentUserId,
  files,
  accentColor,
}: {
  projectId: string;
  myRole: ProjectMemberRole;
  currentUserId: string;
  files: ProjectFileItem[];
  accentColor?: string | null;
}) {
  const router = useRouter();
  const palette = resolveAccent(accentColor);
  const isOwner = myRole === "owner";
  const { toast, showToast } = useStudioToast();

  const [optimisticFiles, removeOptimisticFile] = React.useOptimistic(
    files,
    (state, deletedId: string) => state.filter((f) => f.id !== deletedId)
  );

  const [dragging, setDragging] = React.useState(false);
  const [uploading, setUploading] = React.useState<UploadingItem[]>([]);
  const [category, setCategory] = React.useState<FileCategory>("all");
  const [groupBy, setGroupBy] = React.useState<FileGroupBy>("type");
  const [sortBy, setSortBy] = React.useState<FileSortBy>("newest");
  const [layoutMode, setLayoutMode] = React.useState<FileLayoutMode>("list");
  const [collapsedGroups, setCollapsedGroups] = React.useState<Record<string, boolean>>({});
  const [query, setQuery] = React.useState("");
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const [copiedRefId, setCopiedRefId] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const searchRef = React.useRef<HTMLInputElement | null>(null);

  // Press "/" to focus file search
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if (e.key === "/" && !isInput) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const uploadFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    let supabase;
    try {
      supabase = createClient();
    } catch {
      showToast("Supabase storage is not configured.", "error");
      return;
    }

    for (const file of incoming) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        showToast(`"${file.name}" exceeds the 25 MB limit.`, "error");
        continue;
      }

      const fileId = crypto.randomUUID();
      const safeName = sanitizeFileName(file.name);
      const storagePath = `${projectId}/${fileId}/${safeName}`;

      setUploading((prev) => [
        ...prev,
        { id: fileId, name: file.name, size: file.size },
      ]);

      const { error: uploadError } = await supabase.storage
        .from("project-files")
        .upload(storagePath, file, {
          contentType: file.type || "application/octet-stream",
          upsert: false,
        });

      if (uploadError) {
        setUploading((prev) => prev.filter((u) => u.id !== fileId));
        showToast(
          uploadError.message || `Failed to upload "${file.name}".`,
          "error"
        );
        continue;
      }

      const metaRes = await recordFileMetadataAction({
        fileId,
        projectId,
        storagePath,
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        sizeBytes: file.size,
      });

      setUploading((prev) => prev.filter((u) => u.id !== fileId));

      if (metaRes.error) {
        await supabase.storage.from("project-files").remove([storagePath]);
        showToast(metaRes.error, "error");
        continue;
      }

      showToast(`Uploaded "${file.name}"`);
      router.refresh();
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) {
      void uploadFiles(e.dataTransfer.files);
    }
  };

  const handleDownload = async (file: ProjectFileItem) => {
    setDownloadingId(file.id);
    const res = await createFileDownloadUrlAction(projectId, file.id);
    setDownloadingId(null);

    if (res.error || !res.url) {
      showToast(res.error ?? "Could not start download.", "error");
      return;
    }

    const link = document.createElement("a");
    link.href = res.url;
    link.download = file.name;
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast(`Downloading "${file.name}"`);
  };

  const handleCopyRef = async (file: ProjectFileItem) => {
    const token = `#${file.name}`;
    try {
      await navigator.clipboard.writeText(token);
      setCopiedRefId(file.id);
      showToast(`Copied ${token} — reference it in Chat or Tasks`);
      window.setTimeout(() => {
        setCopiedRefId((prev) => (prev === file.id ? null : prev));
      }, 1800);
    } catch {
      showToast("Could not copy file reference", "error");
    }
  };

  const handleDelete = (file: ProjectFileItem) => {
    setConfirmDeleteId(null);
    React.startTransition(async () => {
      removeOptimisticFile(file.id);
      const res = await deleteFileAction(projectId, file.id);
      if (res.error) {
        showToast(res.error, "error");
      } else {
        showToast(`Deleted "${file.name}"`);
      }
      router.refresh();
    });
  };

  // Filter + Sort
  const sortedFiltered = React.useMemo(() => {
    const list = optimisticFiles.filter((f) => {
      if (category !== "all" && classifyMime(f.mime_type, f.name) !== category) {
        return false;
      }
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        f.name.toLowerCase().includes(q) ||
        f.uploaderName.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      if (sortBy === "oldest") {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      return b.size_bytes - a.size_bytes;
    });
  }, [optimisticFiles, category, query, sortBy]);

  // Group files
  const grouped = React.useMemo<FileGroupBucket[]>(() => {
    if (groupBy === "none") {
      return [{ key: "all", label: "All files", files: sortedFiltered }];
    }

    if (groupBy === "type") {
      const order: Exclude<FileCategory, "all">[] = [
        "images",
        "documents",
        "design",
        "archives",
        "other",
      ];
      const map = new Map<Exclude<FileCategory, "all">, ProjectFileItem[]>();
      for (const f of sortedFiltered) {
        const cat = classifyMime(f.mime_type, f.name);
        const arr = map.get(cat) ?? [];
        arr.push(f);
        map.set(cat, arr);
      }
      return order
        .filter((cat) => (map.get(cat)?.length ?? 0) > 0)
        .map((cat) => ({
          key: cat,
          label: CATEGORY_META[cat].label,
          category: cat,
          files: map.get(cat)!,
        }));
    }

    if (groupBy === "uploader") {
      const map = new Map<string, FileGroupBucket>();
      for (const f of sortedFiltered) {
        const existing = map.get(f.uploaded_by);
        if (existing) {
          existing.files.push(f);
        } else {
          map.set(f.uploaded_by, {
            key: f.uploaded_by,
            label: f.uploaderName,
            uploader: {
              id: f.uploaded_by,
              name: f.uploaderName,
              avatarUrl: f.uploaderAvatarUrl,
            },
            files: [f],
          });
        }
      }
      return Array.from(map.values()).sort((a, b) => b.files.length - a.files.length);
    }

    // groupBy === "date"
    const map = new Map<string, { bucket: FileGroupBucket; order: number }>();
    for (const f of sortedFiltered) {
      const b = getDateBucket(f.created_at);
      const existing = map.get(b.key);
      if (existing) {
        existing.bucket.files.push(f);
      } else {
        map.set(b.key, {
          order: b.order,
          bucket: { key: b.key, label: b.label, files: [f] },
        });
      }
    }
    return Array.from(map.values())
      .sort((a, b) => a.order - b.order)
      .map((entry) => entry.bucket);
  }, [sortedFiltered, groupBy]);

  const totalBytes = optimisticFiles.reduce((acc, f) => acc + f.size_bytes, 0);

  const toggleGroup = (key: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const categoryTabs: Array<{ id: FileCategory; label: string }> = [
    { id: "all", label: "All" },
    { id: "documents", label: "Docs" },
    { id: "images", label: "Images" },
    { id: "design", label: "Design" },
    { id: "archives", label: "Archives" },
  ];

  return (
    <div className="w-full px-5 py-7 sm:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-[-0.02em] text-foreground">
              Project Files
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-surface px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">
              <ShieldCheck className="h-3 w-3 text-emerald-500" />
              Private Vault
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {optimisticFiles.length}{" "}
            {optimisticFiles.length === 1 ? "file" : "files"} ·{" "}
            {formatBytes(totalBytes)} total · Type{" "}
            <kbd className="rounded border border-border bg-muted/60 px-1 py-0.2 font-mono text-[10px] text-foreground">
              #
            </kbd>{" "}
            in Chat or Tasks to reference any file
          </p>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium shadow-xs transition duration-150 active:scale-[0.97] cursor-pointer",
            palette.bg,
            palette.bgHover
          )}
        >
          <UploadCloud className="h-3.5 w-3.5" />
          Upload Files
        </button>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              void uploadFiles(e.target.files);
              e.target.value = "";
            }
          }}
        />
      </div>

      {/* Interactive Drag-and-Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!dragging) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={cn(
          "mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-6 text-center transition duration-150 active:scale-[0.995] cursor-pointer",
          dragging
            ? cn("border-solid bg-surface/90 scale-[1.005]", palette.border)
            : "border-border/80 bg-surface/30 hover:border-foreground/30 hover:bg-surface/60"
        )}
      >
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl border border-border/80 bg-background shadow-2xs transition",
            dragging ? palette.text : "text-muted-foreground"
          )}
        >
          <UploadCloud className="h-4 w-4" />
        </span>
        <div className="mt-2.5 text-xs font-semibold text-foreground">
          {dragging
            ? "Drop files to upload privately"
            : "Drop files here or click to browse"}
        </div>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Design assets, briefs, PDFs, or archives · Up to 25 MB per file
        </p>
      </div>

      {/* Active Upload Queue */}
      <AnimatePresence>
        {uploading.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="mt-4 space-y-2"
          >
            {uploading.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2.5 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Loader2
                    className={cn("h-3.5 w-3.5 shrink-0 animate-spin", palette.text)}
                  />
                  <span className="truncate font-medium text-foreground">
                    Uploading {item.name}…
                  </span>
                </div>
                <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground">
                  {formatBytes(item.size)}
                </span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toolbar: Apple Segmented Category Tabs + Group + Sort + Grid/List + Search */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        {/* macOS Spring Segmented Filter */}
        <div className="no-scrollbar inline-flex max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto rounded-[11px] bg-muted/70 p-[3px] dark:bg-white/[0.06]">
          {categoryTabs.map((tab) => {
            const active = category === tab.id;
            const count =
              tab.id === "all"
                ? optimisticFiles.length
                : optimisticFiles.filter(
                    (f) => classifyMime(f.mime_type, f.name) === tab.id
                  ).length;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={cn(
                  "relative inline-flex shrink-0 items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors active:scale-[0.97] cursor-pointer",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="filesCategoryPill"
                    transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                    className="absolute inset-0 rounded-[8px] bg-background shadow-xs"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span className="relative z-10 font-mono text-[10px] opacity-60">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Controls: Group, Sort, View Toggle, Search */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Group by */}
          <label className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border/80 bg-background px-2.5 text-[11.5px] text-muted-foreground">
            <Layers className="h-3.5 w-3.5 shrink-0 opacity-75" />
            <span className="hidden sm:inline">Group:</span>
            <select
              aria-label="Group files by"
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as FileGroupBy)}
              className="bg-transparent font-medium text-foreground focus:outline-none cursor-pointer"
            >
              <option value="type">Type</option>
              <option value="uploader">Uploader</option>
              <option value="date">Date</option>
              <option value="none">None</option>
            </select>
          </label>

          {/* Sort by */}
          <label className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border/80 bg-background px-2.5 text-[11.5px] text-muted-foreground">
            <ArrowUpDown className="h-3.5 w-3.5 shrink-0 opacity-75" />
            <select
              aria-label="Sort files by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as FileSortBy)}
              className="bg-transparent font-medium text-foreground focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="name">Name (A–Z)</option>
              <option value="size">Largest</option>
            </select>
          </label>

          {/* List / Grid Apple Segmented Control */}
          <div
            role="radiogroup"
            aria-label="File layout"
            className="inline-flex h-8 items-center rounded-[10px] bg-muted/70 p-[3px] dark:bg-white/[0.06]"
          >
            {(
              [
                { id: "list", icon: List, label: "List view" },
                { id: "grid", icon: LayoutGrid, label: "Grid view" },
              ] as const
            ).map((opt) => {
              const active = layoutMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLayoutMode(opt.id)}
                  aria-label={opt.label}
                  title={opt.label}
                  className={cn(
                    "relative inline-flex h-6 w-7 items-center justify-center rounded-[7px] transition-colors active:scale-[0.95] cursor-pointer",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="filesLayoutPill"
                      transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                      className="absolute inset-0 rounded-[7px] bg-background shadow-xs"
                    />
                  )}
                  <opt.icon className="relative z-10 h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search files... ( / )"
              className="h-8 w-full rounded-lg border border-border/80 bg-background pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground transition focus:border-foreground/40 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* File Repository */}
      {sortedFiltered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/25 px-6 py-14 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
            <FolderLock className="h-5 w-5" />
          </span>
          <h3 className="mt-4 text-sm font-semibold text-foreground">
            {optimisticFiles.length === 0
              ? "No files uploaded yet"
              : "No matching files"}
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
            {optimisticFiles.length === 0
              ? "Drop deliverables, contracts, or reference assets above to share them securely inside this workspace."
              : "Try clearing your search query or switching file categories."}
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {grouped.map((group) => {
            const isCollapsed = Boolean(collapsedGroups[group.key]);
            const showGroupHeader = groupBy !== "none";
            const groupSize = group.files.reduce((sum, f) => sum + f.size_bytes, 0);

            return (
              <section key={group.key} className="space-y-2">
                {showGroupHeader && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.key)}
                    className="group/hdr flex w-full items-center justify-between gap-2 rounded-lg px-1 py-1 text-left transition hover:bg-surface/60 cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 text-muted-foreground transition-transform duration-200",
                          isCollapsed && "-rotate-90"
                        )}
                      />
                      {group.uploader ? (
                        <UserAvatar
                          name={group.uploader.name}
                          seed={group.uploader.id}
                          avatarUrl={group.uploader.avatarUrl}
                          size="xs"
                        />
                      ) : (
                        <FolderOpen
                          className={cn(
                            "h-3.5 w-3.5",
                            group.category
                              ? CATEGORY_META[group.category].iconColor
                              : "text-muted-foreground"
                          )}
                        />
                      )}
                      <span className="text-xs font-semibold tracking-[-0.01em] text-foreground">
                        {group.label}
                      </span>
                      <span className="rounded-full bg-muted/80 px-1.5 py-0.2 font-mono text-[10px] text-muted-foreground">
                        {group.files.length}
                      </span>
                    </div>
                    <span className="font-mono text-[10.5px] text-muted-foreground">
                      {formatBytes(groupSize)}
                    </span>
                  </button>
                )}

                {!isCollapsed &&
                  (layoutMode === "list" ? (
                    <div className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
                      <AnimatePresence initial={false}>
                        {group.files.map((file) => {
                          const cat = classifyMime(file.mime_type, file.name);
                          const Icon = getFileIcon(file.mime_type, file.name);
                          const canDelete = isOwner || file.uploaded_by === currentUserId;
                          const confirmingDelete = confirmDeleteId === file.id;
                          const isDownloading = downloadingId === file.id;
                          const isCopied = copiedRefId === file.id;

                          return (
                            <motion.div
                              key={file.id}
                              layout="position"
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                              onMouseLeave={() => {
                                if (confirmingDelete) setConfirmDeleteId(null);
                              }}
                              className="group relative flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface/70 sm:flex-nowrap"
                            >
                              <div className="flex min-w-0 flex-1 items-center gap-3">
                                <span
                                  className={cn(
                                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition",
                                    CATEGORY_META[cat].tint,
                                    CATEGORY_META[cat].iconColor
                                  )}
                                >
                                  <Icon className="h-4 w-4" />
                                </span>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => void handleDownload(file)}
                                      className="block max-w-full truncate text-left text-[13.5px] font-medium text-foreground transition hover:underline cursor-pointer"
                                    >
                                      {file.name}
                                    </button>
                                    <span className="hidden shrink-0 rounded bg-muted/70 px-1.5 py-0.2 font-mono text-[9.5px] font-medium text-muted-foreground sm:inline">
                                      {getFileExtension(file.name)}
                                    </span>
                                  </div>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                                    <span className="inline-flex items-center gap-1.5">
                                      <UserAvatar
                                        name={file.uploaderName}
                                        seed={file.uploaded_by}
                                        avatarUrl={file.uploaderAvatarUrl}
                                        size="xs"
                                        className="h-4 w-4 text-[8px]"
                                      />
                                      <span>{file.uploaderName}</span>
                                    </span>
                                    <span>·</span>
                                    <span className="font-mono">
                                      {formatBytes(file.size_bytes)}
                                    </span>
                                    <span>·</span>
                                    <span className="font-mono">
                                      {new Date(file.created_at).toLocaleDateString(
                                        "en-US",
                                        {
                                          month: "short",
                                          day: "numeric",
                                          year: "numeric",
                                        }
                                      )}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Hover-revealed Apple action pill */}
                              <div
                                className={cn(
                                  "flex shrink-0 items-center gap-0.5 rounded-xl border border-border/80 bg-background/95 p-0.5 shadow-xs backdrop-blur-sm transition-all duration-150",
                                  confirmingDelete || isDownloading || isCopied
                                    ? "opacity-100 translate-x-0"
                                    : "opacity-100 sm:pointer-events-none sm:translate-x-1 sm:opacity-0 sm:group-hover:pointer-events-auto sm:group-hover:translate-x-0 sm:group-hover:opacity-100 sm:group-focus-within:pointer-events-auto sm:group-focus-within:translate-x-0 sm:group-focus-within:opacity-100"
                                )}
                              >
                                {confirmingDelete ? (
                                  <div className="flex items-center gap-1 px-1">
                                    <button
                                      type="button"
                                      onClick={() => handleDelete(file)}
                                      className="rounded-lg px-2 py-1 text-[10.5px] font-semibold text-red-500 transition hover:bg-red-500/10 cursor-pointer"
                                    >
                                      Confirm delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="rounded-lg px-1.5 py-1 text-[10.5px] text-muted-foreground transition hover:text-foreground cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => void handleCopyRef(file)}
                                      title="Copy #file reference for Chat or Tasks"
                                      className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-muted-foreground transition hover:bg-surface hover:text-foreground active:scale-[0.96] cursor-pointer"
                                    >
                                      {isCopied ? (
                                        <Check className="h-3 w-3 text-emerald-500" />
                                      ) : (
                                        <Hash className="h-3 w-3" />
                                      )}
                                      <span>{isCopied ? "Copied" : "Ref"}</span>
                                    </button>

                                    <button
                                      type="button"
                                      disabled={isDownloading}
                                      onClick={() => void handleDownload(file)}
                                      title="Download private file"
                                      aria-label={`Download ${file.name}`}
                                      className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-[11px] font-medium text-muted-foreground transition hover:bg-surface hover:text-foreground active:scale-[0.96] disabled:opacity-50 cursor-pointer"
                                    >
                                      {isDownloading ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                      ) : (
                                        <Download className="h-3.5 w-3.5" />
                                      )}
                                      <span>Download</span>
                                    </button>

                                    {canDelete && (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(file.id)}
                                        title="Delete file"
                                        aria-label={`Delete ${file.name}`}
                                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-red-500/10 hover:text-red-500 active:scale-[0.95] cursor-pointer"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  ) : (
                    /* Apple Finder-style Card Grid */
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {group.files.map((file) => {
                        const cat = classifyMime(file.mime_type, file.name);
                        const Icon = getFileIcon(file.mime_type, file.name);
                        const canDelete = isOwner || file.uploaded_by === currentUserId;
                        const isDownloading = downloadingId === file.id;
                        const isCopied = copiedRefId === file.id;

                        return (
                          <motion.div
                            key={file.id}
                            layout="position"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-3.5 shadow-2xs transition hover:border-foreground/20 hover:shadow-sm"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <span
                                  className={cn(
                                    "flex h-10 w-10 items-center justify-center rounded-xl border",
                                    CATEGORY_META[cat].tint,
                                    CATEGORY_META[cat].iconColor
                                  )}
                                >
                                  <Icon className="h-4.5 w-4.5" />
                                </span>
                                <span className="rounded-md bg-muted/70 px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-muted-foreground">
                                  {getFileExtension(file.name)}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => void handleDownload(file)}
                                className="mt-3 block w-full truncate text-left text-[13px] font-medium text-foreground transition hover:underline cursor-pointer"
                                title={file.name}
                              >
                                {file.name}
                              </button>

                              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                <UserAvatar
                                  name={file.uploaderName}
                                  seed={file.uploaded_by}
                                  avatarUrl={file.uploaderAvatarUrl}
                                  size="xs"
                                  className="h-4 w-4 text-[8px]"
                                />
                                <span className="truncate">{file.uploaderName}</span>
                                <span className="ml-auto shrink-0 font-mono text-[10.5px]">
                                  {formatBytes(file.size_bytes)}
                                </span>
                              </div>
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5">
                              <span className="font-mono text-[10px] text-muted-foreground">
                                {new Date(file.created_at).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => void handleCopyRef(file)}
                                  title="Copy #file reference"
                                  className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[10.5px] font-medium text-muted-foreground transition hover:bg-surface hover:text-foreground active:scale-[0.95] cursor-pointer"
                                >
                                  {isCopied ? (
                                    <Check className="h-3 w-3 text-emerald-500" />
                                  ) : (
                                    <Hash className="h-3 w-3" />
                                  )}
                                  <span>{isCopied ? "Copied" : "Ref"}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isDownloading}
                                  onClick={() => void handleDownload(file)}
                                  title="Download"
                                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground active:scale-[0.95] cursor-pointer"
                                >
                                  {isDownloading ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Download className="h-3 w-3" />
                                  )}
                                </button>
                                {canDelete && (
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(file)}
                                    title="Delete file"
                                    className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition hover:bg-red-500/10 hover:text-red-500 active:scale-[0.95] cursor-pointer"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  ))}
              </section>
            );
          })}
        </div>
      )}

      <StudioToast toast={toast} accentColor={accentColor} />
    </div>
  );
}
