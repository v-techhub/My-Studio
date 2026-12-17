"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { AtSign, Hash } from "lucide-react";
import { UserAvatar } from "@/components/ui/user-avatar";
import { getReferenceFileIcon } from "@/components/ui/rich-reference-text";
import type { ProjectFileItem } from "@/lib/dal/files";
import type { ProjectMemberProfile } from "@/lib/dal/projects";
import { cn } from "@/lib/utils";

export type ReferenceTrigger =
  | { kind: "mention"; query: string; start: number }
  | { kind: "file"; query: string; start: number }
  | null;

function formatCompactBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function detectReferenceTrigger(
  text: string,
  caret: number
): ReferenceTrigger {
  const before = text.slice(0, caret);

  // Match @mention (supports single word or partial typing)
  const mentionMatch = before.match(/(?:^|\s)@([^\s@#]*)$/);
  if (mentionMatch) {
    return {
      kind: "mention",
      query: mentionMatch[1],
      start: caret - mentionMatch[1].length - 1,
    };
  }

  // Match #file reference (supports spaces in filename search up to 32 chars)
  const fileMatch = before.match(/(?:^|\s)#([^\n@#]{0,32})$/);
  if (fileMatch) {
    return {
      kind: "file",
      query: fileMatch[1],
      start: caret - fileMatch[1].length - 1,
    };
  }

  return null;
}

export function ReferenceAutocompletePopover({
  trigger,
  members,
  files,
  activeIndex,
  onSelectMember,
  onSelectFile,
  placement = "top",
}: {
  trigger: ReferenceTrigger;
  members: ProjectMemberProfile[];
  files: ProjectFileItem[];
  activeIndex: number;
  onSelectMember: (member: ProjectMemberProfile) => void;
  onSelectFile: (file: ProjectFileItem) => void;
  placement?: "top" | "bottom";
}) {
  const memberMatches = React.useMemo(() => {
    if (trigger?.kind !== "mention") return [];
    const q = trigger.query.toLowerCase();
    return members.filter(
      (m) =>
        m.fullName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
    );
  }, [trigger, members]);

  const fileMatches = React.useMemo(() => {
    if (trigger?.kind !== "file") return [];
    const q = trigger.query.toLowerCase();
    return files.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.uploaderName.toLowerCase().includes(q)
    );
  }, [trigger, files]);

  const isOpen =
    (trigger?.kind === "mention" && memberMatches.length > 0) ||
    (trigger?.kind === "file" && fileMatches.length > 0);

  return (
    <AnimatePresence>
      {isOpen && trigger && (
        <motion.div
          role="listbox"
          initial={{ opacity: 0, y: placement === "top" ? 6 : -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: placement === "top" ? 4 : -4, scale: 0.98 }}
          transition={{ type: "spring", bounce: 0, duration: 0.2 }}
          className={cn(
            "absolute right-0 left-0 z-50 max-h-56 overflow-y-auto rounded-2xl border border-border/80 bg-popover/95 p-1.5 shadow-xl backdrop-blur-xl backdrop-saturate-[180%]",
            placement === "top" ? "bottom-full mb-2" : "top-full mt-1.5"
          )}
        >
          <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">
            {trigger.kind === "mention" ? (
              <>
                <AtSign className="h-3 w-3" />
                <span>Mention teammate</span>
              </>
            ) : (
              <>
                <Hash className="h-3 w-3" />
                <span>Reference project file</span>
              </>
            )}
            <span className="ml-auto font-mono text-[9.5px] font-normal normal-case opacity-70">
              ↑↓ · Enter
            </span>
          </div>

          {trigger.kind === "mention"
            ? memberMatches.map((member, idx) => (
                <button
                  key={member.userId}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelectMember(member);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition active:scale-[0.99] cursor-pointer",
                    idx === activeIndex
                      ? "bg-accent text-accent-foreground"
                      : "text-popover-foreground hover:bg-accent/60"
                  )}
                >
                  <UserAvatar
                    name={member.fullName}
                    seed={member.userId}
                    avatarUrl={member.avatarUrl}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{member.fullName}</div>
                    <div className="truncate text-[10.5px] text-muted-foreground">
                      {member.email}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-[10px] capitalize text-muted-foreground">
                    {member.role}
                  </span>
                </button>
              ))
            : fileMatches.map((file, idx) => {
                const Icon = getReferenceFileIcon(file.mime_type, file.name);
                return (
                  <button
                    key={file.id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onSelectFile(file);
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition active:scale-[0.99] cursor-pointer",
                      idx === activeIndex
                        ? "bg-accent text-accent-foreground"
                        : "text-popover-foreground hover:bg-accent/60"
                    )}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-surface text-muted-foreground">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{file.name}</div>
                      <div className="truncate text-[10.5px] text-muted-foreground">
                        {file.uploaderName}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                      {formatCompactBytes(file.size_bytes)}
                    </span>
                  </button>
                );
              })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
