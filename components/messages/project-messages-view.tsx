"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Send,
  Copy,
  ArrowDown,
  MessageSquare,
  Wifi,
  WifiOff,
  Loader2,
  CornerDownLeft,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  markProjectMessagesReadAction,
  sendMessageAction,
} from "@/features/messages/actions";
import { StudioToast, useStudioToast } from "@/components/ui/studio-toast";
import { UserAvatar } from "@/components/ui/user-avatar";
import { resolveAccent } from "@/lib/accent";
import type { ProjectMessageItem } from "@/lib/dal/messages";
import type { ProjectMemberProfile } from "@/lib/dal/projects";
import { cn } from "@/lib/utils";

interface LocalMessage extends ProjectMessageItem {
  pending?: boolean;
  failed?: boolean;
}

function getDayKey(iso: string): string {
  return iso.slice(0, 10);
}

function formatDayLabel(dayKey: string, todayKey: string, yesterdayKey: string): string {
  if (dayKey === todayKey) return "Today";
  if (dayKey === yesterdayKey) return "Yesterday";
  const [y, m, d] = dayKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("")
      .slice(0, 2) || "MS"
  );
}

export function ProjectMessagesView({
  projectId,
  projectName,
  currentUserId,
  currentUserName,
  currentUserEmail,
  members,
  initialMessages,
  todayKey,
  yesterdayKey,
  accentColor,
}: {
  projectId: string;
  projectName: string;
  currentUserId: string;
  currentUserName: string;
  currentUserEmail: string;
  members: ProjectMemberProfile[];
  initialMessages: ProjectMessageItem[];
  todayKey: string;
  yesterdayKey: string;
  accentColor?: string | null;
}) {
  const palette = resolveAccent(accentColor);
  const { toast, showToast } = useStudioToast();

  const [messages, setMessages] =
    React.useState<LocalMessage[]>(initialMessages);
  const [draft, setDraft] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [realtimeStatus, setRealtimeStatus] = React.useState<
    "connecting" | "live" | "offline"
  >("connecting");
  const [hasNewBelow, setHasNewBelow] = React.useState(false);

  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const isNearBottomRef = React.useRef(true);

  const memberMap = React.useMemo(() => {
    const map = new Map<string, ProjectMemberProfile>();
    for (const m of members) {
      map.set(m.userId, m);
    }
    return map;
  }, [members]);

  const scrollToBottom = React.useCallback((smooth = true) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
    setHasNewBelow(false);
  }, []);

  // Scroll to bottom on initial mount & mark project messages read
  React.useEffect(() => {
    scrollToBottom(false);
    void markProjectMessagesReadAction(projectId);
  }, [projectId, scrollToBottom]);

  // Track whether user is near bottom of the message thread
  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 110;
    isNearBottomRef.current = nearBottom;
    if (nearBottom) {
      setHasNewBelow(false);
    }
  };

  // Subscribe to Supabase Realtime INSERT events for this project's messages
  React.useEffect(() => {
    let supabase;
    try {
      supabase = createClient();
    } catch {
      return;
    }

    const channel = supabase
      .channel(`project-messages:${projectId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `project_id=eq.${projectId}`,
        },
        (payload) => {
          const row = payload.new as {
            id: string;
            project_id: string;
            sender_id: string;
            body: string;
            created_at: string;
          };

          const senderMember = memberMap.get(row.sender_id);
          const incoming: LocalMessage = {
            id: row.id,
            project_id: row.project_id,
            sender_id: row.sender_id,
            senderName:
              senderMember?.fullName ??
              (row.sender_id === currentUserId
                ? currentUserName
                : "Participant"),
            senderEmail:
              senderMember?.email ??
              (row.sender_id === currentUserId ? currentUserEmail : ""),
            senderAvatarUrl: senderMember?.avatarUrl ?? null,
            body: row.body,
            created_at: row.created_at,
          };

          setMessages((prev) => {
            // Skip if already present by ID
            if (prev.some((m) => m.id === incoming.id)) {
              return prev.map((m) =>
                m.id === incoming.id ? { ...incoming, pending: false } : m
              );
            }
            // Replace matching optimistic message from current user
            const optimisticIdx = prev.findIndex(
              (m) =>
                m.pending &&
                m.sender_id === incoming.sender_id &&
                m.body.trim() === incoming.body.trim()
            );
            if (optimisticIdx !== -1) {
              const next = [...prev];
              next[optimisticIdx] = incoming;
              return next;
            }
            return [...prev, incoming];
          });

          if (row.sender_id !== currentUserId) {
            void markProjectMessagesReadAction(projectId);
          }

          if (isNearBottomRef.current || row.sender_id === currentUserId) {
            requestAnimationFrame(() => scrollToBottom(true));
          } else {
            setHasNewBelow(true);
          }
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setRealtimeStatus("live");
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setRealtimeStatus("offline");
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [
    projectId,
    currentUserId,
    currentUserName,
    currentUserEmail,
    memberMap,
    scrollToBottom,
  ]);

  // Auto-grow textarea height smoothly
  const adjustTextareaHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  const handleSend = async () => {
    const trimmed = draft.trim();
    if (!trimmed || sending) return;

    const tempId = `temp-${crypto.randomUUID()}`;
    const optimisticMsg: LocalMessage = {
      id: tempId,
      project_id: projectId,
      sender_id: currentUserId,
      senderName: currentUserName,
      senderEmail: currentUserEmail,
      senderAvatarUrl: memberMap.get(currentUserId)?.avatarUrl ?? null,
      body: trimmed,
      created_at: new Date().toISOString(),
      pending: true,
    };

    setDraft("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setMessages((prev) => [...prev, optimisticMsg]);
    requestAnimationFrame(() => scrollToBottom(true));

    setSending(true);
    const res = await sendMessageAction(projectId, trimmed);
    setSending(false);

    if (res.error || !res.ok || !res.id) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === tempId ? { ...m, pending: false, failed: true } : m
        )
      );
      showToast(res.error ?? "Failed to send message", "error");
      return;
    }

    // Reconcile optimistic ID with real server ID (in case Realtime hasn't arrived yet)
    setMessages((prev) => {
      const alreadySynced = prev.some((m) => m.id === res.id);
      if (alreadySynced) {
        return prev.filter((m) => m.id !== tempId);
      }
      return prev.map((m) =>
        m.id === tempId
          ? {
              ...m,
              id: res.id!,
              created_at: res.created_at ?? m.created_at,
              pending: false,
            }
          : m
      );
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const handleCopyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Message copied");
    } catch {
      showToast("Could not copy message", "error");
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-14.5rem)] min-h-[440px] w-full max-w-6xl flex-col px-4 py-4 sm:h-[calc(100dvh-13.5rem)] sm:px-8 sm:py-6">
      {/* Main Architectural Chat Surface */}
      <div className="relative flex flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card">
        {/* Thread Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-border bg-surface/50 px-5 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <MessageSquare className={cn("h-4 w-4 shrink-0", palette.text)} />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-foreground">
                {projectName} Thread
              </div>
              <div className="truncate text-[11px] text-muted-foreground">
                {members.length}{" "}
                {members.length === 1 ? "participant" : "participants"} ·
                Private project conversation
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground">
            {realtimeStatus === "live" ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <Wifi className="h-3 w-3 text-emerald-500" />
                <span>Live</span>
              </>
            ) : realtimeStatus === "offline" ? (
              <>
                <WifiOff className="h-3 w-3 text-amber-500" />
                <span>Reconnecting</span>
              </>
            ) : (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>Connecting</span>
              </>
            )}
          </div>
        </div>

        {/* Scrollable Message History */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="relative flex-1 overflow-y-auto px-4 py-5 sm:px-6"
        >
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground">
                <MessageSquare className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-sm font-semibold text-foreground">
                Start the conversation
              </h3>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                Keep all project updates, approvals, and client feedback in one
                calm place instead of scattered WhatsApp threads.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {messages.map((msg, idx) => {
                const prev = idx > 0 ? messages[idx - 1] : null;
                const dayKey = getDayKey(msg.created_at);
                const prevDayKey = prev ? getDayKey(prev.created_at) : null;
                const showDateDivider = dayKey !== prevDayKey;

                const sameSenderAsPrev =
                  Boolean(prev) &&
                  !showDateDivider &&
                  prev!.sender_id === msg.sender_id &&
                  Math.abs(
                    new Date(msg.created_at).getTime() -
                      new Date(prev!.created_at).getTime()
                  ) <
                    5 * 60 * 1000;

                const isMe = msg.sender_id === currentUserId;
                const senderRole = memberMap.get(msg.sender_id)?.role;

                return (
                  <React.Fragment key={msg.id}>
                    {showDateDivider && (
                      <div className="my-5 flex items-center gap-3">
                        <div className="h-px flex-1 bg-border" />
                        <span className="font-mono text-[10px] font-medium tracking-wider uppercase text-muted-foreground">
                          {formatDayLabel(dayKey, todayKey, yesterdayKey)}
                        </span>
                        <div className="h-px flex-1 bg-border" />
                      </div>
                    )}

                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      className={cn(
                        "group flex items-end gap-2.5",
                        isMe ? "justify-end" : "justify-start",
                        !sameSenderAsPrev && idx > 0 && !showDateDivider
                          ? "pt-3"
                          : ""
                      )}
                    >
                      {/* Other participant avatar (left) */}
                      {!isMe && (
                        <div className="w-7 shrink-0">
                          {!sameSenderAsPrev && (
                            <UserAvatar
                              name={msg.senderName}
                              seed={msg.sender_id}
                              avatarUrl={msg.senderAvatarUrl}
                              size="md"
                            />
                          )}
                        </div>
                      )}

                      <div
                        className={cn(
                          "flex max-w-[78%] flex-col sm:max-w-[68%]",
                          isMe ? "items-end" : "items-start"
                        )}
                      >
                        {!sameSenderAsPrev && (
                          <div
                            className={cn(
                              "mb-1 flex items-center gap-1.5 px-1 text-[10.5px]",
                              isMe ? "flex-row-reverse" : "flex-row"
                            )}
                          >
                            <span className="font-medium text-foreground">
                              {isMe ? "You" : msg.senderName}
                            </span>
                            {senderRole && !isMe && (
                              <span className="rounded-full bg-surface px-1.5 py-0.25 text-[9.5px] capitalize text-muted-foreground">
                                {senderRole}
                              </span>
                            )}
                            <span className="font-mono text-[10px] text-muted-foreground">
                              {formatTime(msg.created_at)}
                            </span>
                          </div>
                        )}

                        <div
                          className={cn(
                            "relative flex items-center gap-1.5",
                            isMe ? "flex-row-reverse" : "flex-row"
                          )}
                        >
                          <div
                            className={cn(
                              "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words transition",
                              isMe
                                ? cn(
                                    "rounded-br-md border border-transparent",
                                    palette.bg
                                  )
                                : "rounded-bl-md border border-border bg-surface/80 text-foreground",
                              msg.pending && "opacity-75",
                              msg.failed && "border-red-500/50 opacity-80"
                            )}
                          >
                            {msg.body}
                          </div>

                          {/* Hover-revealed Copy button (subtly visible on touch) */}
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(msg.body)}
                            title="Copy message"
                            aria-label="Copy message"
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border bg-background/90 text-muted-foreground opacity-60 shadow-2xs transition hover:text-foreground sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 cursor-pointer"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>

                        {msg.failed && (
                          <span className="mt-1 text-[10.5px] text-red-400">
                            Failed to send — please try again.
                          </span>
                        )}
                      </div>
                    </motion.div>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>

        {/* Floating "New message" jump pill */}
        <AnimatePresence>
          {hasNewBelow && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              onClick={() => scrollToBottom(true)}
              className={cn(
                "absolute right-5 bottom-24 z-20 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium shadow-lg cursor-pointer",
                palette.bg,
                palette.bgHover
              )}
            >
              <ArrowDown className="h-3.5 w-3.5" />
              New message
            </motion.button>
          )}
        </AnimatePresence>

        {/* Composer */}
        <div className="border-t border-border bg-surface/40 p-3 sm:p-4">
          <div className="flex items-end gap-2 rounded-xl border border-border bg-background px-3 py-2 transition focus-within:border-foreground/35 focus-within:ring-2 focus-within:ring-foreground/5">
            <textarea
              ref={textareaRef}
              rows={1}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                adjustTextareaHeight();
              }}
              onKeyDown={handleKeyDown}
              placeholder="Write a message to your project workspace…"
              className="max-h-40 min-h-[28px] flex-1 resize-none bg-transparent py-1 text-base text-foreground placeholder:text-muted-foreground focus:outline-none sm:text-sm"
            />
            <button
              type="button"
              disabled={!draft.trim() || sending}
              onClick={() => void handleSend()}
              aria-label="Send message"
              className={cn(
                "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-xs transition active:scale-95 disabled:opacity-40 cursor-pointer",
                palette.bg,
                palette.bgHover
              )}
            >
              {sending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
          <div className="mt-1.5 flex items-center justify-between px-1 text-[10.5px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="h-2.5 w-2.5" />
              Enter to send · Shift+Enter for new line
            </span>
            <span className="font-mono text-[10px]">
              End-to-end project scoped
            </span>
          </div>
        </div>
      </div>

      <StudioToast toast={toast} accentColor={accentColor} />
    </div>
  );
}
