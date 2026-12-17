"use client";

import * as React from "react";
import {
  FileText,
  Image as ImageIcon,
  FileArchive,
  FileCode2,
  File,
  Download,
  Loader2,
} from "lucide-react";
import { createFileDownloadUrlAction } from "@/features/files/actions";
import type { ProjectFileItem } from "@/lib/dal/files";
import type { ProjectMemberProfile } from "@/lib/dal/projects";
import { cn } from "@/lib/utils";

function formatShortBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getReferenceFileIcon(mime: string, name: string) {
  const m = mime.toLowerCase();
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (m.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)) {
    return ImageIcon;
  }
  if (m.includes("pdf") || m.includes("document") || ["pdf", "doc", "docx", "txt", "md", "csv"].includes(ext)) {
    return FileText;
  }
  if (["fig", "sketch", "xd", "psd", "json", "ts", "tsx", "js", "css", "html"].includes(ext)) {
    return FileCode2;
  }
  if (m.includes("zip") || m.includes("archive") || ["zip", "rar", "7z", "tar"].includes(ext)) {
    return FileArchive;
  }
  return File;
}

type Segment =
  | { type: "text"; value: string }
  | { type: "mention"; label: string; member?: ProjectMemberProfile }
  | { type: "file"; label: string; file: ProjectFileItem };

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseReferences(
  text: string,
  members: ProjectMemberProfile[],
  files: ProjectFileItem[]
): Segment[] {
  const tokenPatterns: Array<{
    pattern: string;
    kind: "mention" | "file";
    member?: ProjectMemberProfile;
    file?: ProjectFileItem;
  }> = [];

  // Longest names first so multi-word names & filenames with spaces match cleanly
  const sortedFiles = [...files].sort((a, b) => b.name.length - a.name.length);
  for (const file of sortedFiles) {
    if (file.name.trim()) {
      tokenPatterns.push({
        pattern: `#${escapeRegex(file.name.trim())}`,
        kind: "file",
        file,
      });
    }
  }

  const sortedMembers = [...members].sort(
    (a, b) => b.fullName.length - a.fullName.length
  );
  for (const member of sortedMembers) {
    const handle = member.fullName.trim();
    if (handle) {
      tokenPatterns.push({
        pattern: `@${escapeRegex(handle)}`,
        kind: "mention",
        member,
      });
    }
    const emailPrefix = member.email.split("@")[0]?.trim();
    if (emailPrefix && emailPrefix.toLowerCase() !== handle.toLowerCase()) {
      tokenPatterns.push({
        pattern: `@${escapeRegex(emailPrefix)}`,
        kind: "mention",
        member,
      });
    }
  }

  // Fallback generic @word mention when member list doesn't match
  const combinedSource = [
    ...tokenPatterns.map((t) => t.pattern),
    "@[A-Za-z0-9._-]+",
  ].join("|");

  if (!combinedSource) return [{ type: "text", value: text }];

  const regex = new RegExp(`(${combinedSource})`, "gi");
  const segments: Segment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(regex)) {
    const idx = match.index ?? 0;
    const raw = match[0];

    // Ensure token is at start or preceded by whitespace/punctuation
    if (idx > 0 && !/[\s(\[{,.;:!?]/.test(text[idx - 1])) {
      continue;
    }

    if (idx > lastIndex) {
      segments.push({ type: "text", value: text.slice(lastIndex, idx) });
    }

    if (raw.startsWith("#")) {
      const targetName = raw.slice(1).toLowerCase();
      const matchedFile = files.find(
        (f) => f.name.trim().toLowerCase() === targetName
      );
      if (matchedFile) {
        segments.push({ type: "file", label: matchedFile.name, file: matchedFile });
      } else {
        segments.push({ type: "text", value: raw });
      }
    } else if (raw.startsWith("@")) {
      const target = raw.slice(1).toLowerCase();
      const matchedMember = members.find(
        (m) =>
          m.fullName.trim().toLowerCase() === target ||
          m.email.split("@")[0]?.toLowerCase() === target
      );
      segments.push({
        type: "mention",
        label: raw,
        member: matchedMember,
      });
    }

    lastIndex = idx + raw.length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ type: "text", value: text }];
}

export function RichReferenceText({
  text,
  projectId,
  members = [],
  files = [],
  inverted = false,
  onDownloadError,
}: {
  text: string;
  projectId: string;
  members?: ProjectMemberProfile[];
  files?: ProjectFileItem[];
  /** True when rendered inside a dark/accent outgoing message bubble */
  inverted?: boolean;
  onDownloadError?: (message: string) => void;
}) {
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);

  const segments = React.useMemo(
    () => parseReferences(text, members, files),
    [text, members, files]
  );

  const handleOpenFile = async (
    e: React.MouseEvent,
    file: ProjectFileItem
  ) => {
    e.stopPropagation();
    setDownloadingId(file.id);
    const res = await createFileDownloadUrlAction(projectId, file.id);
    setDownloadingId(null);

    if (res.error || !res.url) {
      onDownloadError?.(res.error ?? "Could not open file");
      return;
    }

    const link = document.createElement("a");
    link.href = res.url;
    link.download = file.name;
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <>
      {segments.map((seg, i) => {
        if (seg.type === "text") {
          return <React.Fragment key={i}>{seg.value}</React.Fragment>;
        }

        if (seg.type === "mention") {
          return (
            <span
              key={i}
              title={seg.member ? `${seg.member.fullName} (${seg.member.role})` : seg.label}
              className={cn(
                "mx-0.5 inline-flex items-center rounded-md px-1.5 py-0.2 text-[0.92em] font-semibold transition-colors",
                inverted
                  ? "bg-white/20 text-white"
                  : "bg-blue-500/12 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400"
              )}
            >
              {seg.label}
            </span>
          );
        }

        const Icon = getReferenceFileIcon(seg.file.mime_type, seg.file.name);
        const isDownloading = downloadingId === seg.file.id;
        const sizeStr = formatShortBytes(seg.file.size_bytes);

        return (
          <button
            key={i}
            type="button"
            disabled={isDownloading}
            onClick={(e) => void handleOpenFile(e, seg.file)}
            title={`Download ${seg.file.name}${sizeStr ? ` (${sizeStr})` : ""}`}
            className={cn(
              "mx-0.5 my-0.5 inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2 py-0.5 align-baseline text-[0.86em] font-medium transition active:scale-[0.97] cursor-pointer",
              inverted
                ? "border-white/25 bg-white/15 text-white hover:bg-white/25"
                : "border-border bg-background/90 text-foreground shadow-2xs hover:border-foreground/30 hover:bg-surface"
            )}
          >
            {isDownloading ? (
              <Loader2 className="h-3 w-3 shrink-0 animate-spin" />
            ) : (
              <Icon className="h-3 w-3 shrink-0 opacity-85" />
            )}
            <span className="max-w-[180px] truncate">{seg.file.name}</span>
            {sizeStr && (
              <span className="hidden font-mono text-[0.82em] opacity-65 sm:inline">
                {sizeStr}
              </span>
            )}
            <Download className="h-2.5 w-2.5 shrink-0 opacity-60" />
          </button>
        );
      })}
    </>
  );
}
