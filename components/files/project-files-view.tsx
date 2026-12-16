"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  UploadCloud,
  Search,
  Download,
  Trash2,
  FolderLock,
  FileText,
  FileImage,
  FileArchive,
  FileCode2,
  FileSpreadsheet,
  File as FileIcon,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  createFileDownloadUrlAction,
  deleteFileAction,
  recordFileMetadataAction,
} from "@/features/files/actions";
import { StudioToast, useStudioToast } from "@/components/ui/studio-toast";
import { resolveAccent } from "@/lib/accent";
import type { ProjectFileItem } from "@/lib/dal/files";
import type { ProjectMemberRole } from "@/types/database";
import { cn } from "@/lib/utils";

const MAX_FILE_SIZE_BYTES = 26_214_400; // 25 MB

type FileCategory = "all" | "images" | "documents" | "other";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function classifyMime(mime: string, name: string): Exclude<FileCategory, "all"> {
  const lowerMime = mime.toLowerCase();
  const lowerName = name.toLowerCase();
  if (lowerMime.startsWith("image/")) return "images";
  if (
    lowerMime.includes("pdf") ||
    lowerMime.includes("word") ||
    lowerMime.includes("document") ||
    lowerMime.includes("spreadsheet") ||
    lowerMime.includes("presentation") ||
    lowerMime.startsWith("text/") ||
    /\.(pdf|doc|docx|txt|md|rtf|csv|xls|xlsx|ppt|pptx)$/.test(lowerName)
  ) {
    return "documents";
  }
  return "other";
}

function getFileIcon(mime: string, name: string) {
  const lowerMime = mime.toLowerCase();
  const lowerName = name.toLowerCase();
  if (lowerMime.startsWith("image/")) return FileImage;
  if (
    lowerMime.includes("zip") ||
    lowerMime.includes("rar") ||
    lowerMime.includes("tar") ||
    lowerMime.includes("gzip") ||
    /\.(zip|rar|7z|tar|gz)$/.test(lowerName)
  ) {
    return FileArchive;
  }
  if (
    lowerMime.includes("spreadsheet") ||
    lowerMime.includes("csv") ||
    /\.(csv|xls|xlsx)$/.test(lowerName)
  ) {
    return FileSpreadsheet;
  }
  if (
    lowerMime.includes("javascript") ||
    lowerMime.includes("json") ||
    lowerMime.includes("xml") ||
    /\.(ts|tsx|js|jsx|json|html|css|sql|py|figma|fig|sketch)$/.test(lowerName)
  ) {
    return FileCode2;
  }
  if (
    lowerMime.includes("pdf") ||
    lowerMime.includes("word") ||
    lowerMime.startsWith("text/") ||
    /\.(pdf|doc|docx|txt|md)$/.test(lowerName)
  ) {
    return FileText;
  }
  return FileIcon;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 180) || "file";
}

interface UploadingItem {
  id: string;
  name: string;
  size: number;
}

export function ProjectFilesView({
  projectId,
  currentUserId,
  myRole,
  files,
  accentColor,
}: {
  projectId: string;
  currentUserId: string;
  myRole: ProjectMemberRole;
  files: ProjectFileItem[];
  accentColor?: string | null;
}) {
  const router = useRouter();
  const palette = resolveAccent(accentColor);
  const { toast, showToast } = useStudioToast();
  const isOwner = myRole === "owner";

  const [optimisticFiles, removeOptimisticFile] = React.useOptimistic(
    files,
    (state: ProjectFileItem[], deletedId: string) =>
      state.filter((f) => f.id !== deletedId)
  );

  const [category, setCategory] = React.useState<FileCategory>("all");
  const [query, setQuery] = React.useState("");
  const [dragging, setDragging] = React.useState(false);
  const [uploading, setUploading] = React.useState<UploadingItem[]>([]);
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null
  );

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const searchRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT"
      )
        return;

      if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "Escape") {
        setConfirmDeleteId(null);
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
        // Roll back storage object if metadata insert failed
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

  const filtered = optimisticFiles.filter((f) => {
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

  const totalBytes = optimisticFiles.reduce((acc, f) => acc + f.size_bytes, 0);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Private Project Files
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">
              <ShieldCheck className="h-3 w-3 text-emerald-500" />
              Private Bucket
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {optimisticFiles.length}{" "}
            {optimisticFiles.length === 1 ? "file" : "files"} ·{" "}
            {formatBytes(totalBytes)} total · Up to 25 MB per file
          </p>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium shadow-xs transition active:scale-[0.98] cursor-pointer",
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
          "mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center transition cursor-pointer",
          dragging
            ? cn("border-solid bg-surface/90 scale-[1.005]", palette.border)
            : "border-border bg-surface/30 hover:border-foreground/30 hover:bg-surface/60"
        )}
      >
        <span
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background transition",
            dragging ? palette.text : "text-muted-foreground"
          )}
        >
          <UploadCloud className="h-4.5 w-4.5" />
        </span>
        <div className="mt-3 text-xs font-semibold text-foreground">
          {dragging
            ? "Drop files to upload privately"
            : "Drop files here or click to browse"}
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          Design assets, briefs, PDFs, or zip archives · Accessible only to
          members of this project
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

      {/* Filter Tabs + Search */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-lg border border-border bg-surface/60 p-1">
          {(
            [
              { id: "all", label: "All" },
              { id: "documents", label: "Documents" },
              { id: "images", label: "Images" },
              { id: "other", label: "Other" },
            ] as { id: FileCategory; label: string }[]
          ).map((tab) => {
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
                  "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition cursor-pointer",
                  active
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
                <span className="font-mono text-[10px] opacity-65">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search files... ( / )"
            className="h-9 w-full rounded-lg border border-border bg-background pr-3 pl-8 text-base text-foreground placeholder:text-muted-foreground transition focus:border-foreground/40 focus:outline-none sm:text-xs"
          />
        </div>
      </div>

      {/* File Repository List */}
      {filtered.length === 0 ? (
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
        <div className="mt-5 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          <AnimatePresence initial={false}>
            {filtered.map((file) => {
              const Icon = getFileIcon(file.mime_type, file.name);
              const canDelete = isOwner || file.uploaded_by === currentUserId;
              const confirmingDelete = confirmDeleteId === file.id;
              const isDownloading = downloadingId === file.id;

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
                  className="group relative flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface/75 sm:flex-nowrap"
                >
                  <span
                    className={cn(
                      "pointer-events-none absolute top-2.5 bottom-2.5 left-0 w-[2px] rounded-r-full opacity-0 transition-opacity duration-150 group-hover:opacity-100",
                      palette.bg
                    )}
                  />

                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition group-hover:text-foreground">
                      <Icon className="h-4 w-4" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => void handleDownload(file)}
                        className="block max-w-full truncate text-left text-sm font-medium text-foreground transition hover:underline cursor-pointer"
                      >
                        {file.name}
                      </button>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                        <span>Uploaded by {file.uploaderName}</span>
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

                  {/* Hover-revealed native action tray */}
                  <div
                    className={cn(
                      "flex shrink-0 items-center gap-1 rounded-lg border border-border/80 bg-background/95 p-0.5 shadow-xs transition-all duration-150",
                      confirmingDelete || isDownloading
                        ? "opacity-100 translate-x-0"
                        : "opacity-100 sm:pointer-events-none sm:translate-x-1 sm:opacity-0 sm:group-hover:pointer-events-auto sm:group-hover:translate-x-0 sm:group-hover:opacity-100 sm:group-focus-within:pointer-events-auto sm:group-focus-within:translate-x-0 sm:group-focus-within:opacity-100"
                    )}
                  >
                    {confirmingDelete ? (
                      <div className="flex items-center gap-1 px-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(file)}
                          className="rounded px-2 py-0.5 text-[10.5px] font-semibold text-red-400 transition hover:bg-red-500/15 cursor-pointer"
                        >
                          Confirm delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded px-1.5 py-0.5 text-[10.5px] text-muted-foreground transition hover:text-foreground cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={isDownloading}
                          onClick={() => void handleDownload(file)}
                          title="Download private file"
                          aria-label={`Download ${file.name}`}
                          className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[11px] font-medium text-muted-foreground transition hover:bg-surface hover:text-foreground disabled:opacity-50 cursor-pointer"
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
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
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
      )}

      <StudioToast toast={toast} accentColor={accentColor} />
    </div>
  );
}
