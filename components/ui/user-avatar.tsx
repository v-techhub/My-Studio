"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Curated editorial studio pigment pairs for deterministic initials avatars.
 * Subtle diagonal tonal gradients + hairline inset sheen give each member a
 * distinct, recognizable identity without feeling flat or generic.
 */
const STUDIO_PIGMENTS = [
  {
    bg: "bg-gradient-to-br from-blue-500/20 via-indigo-500/15 to-sky-500/25 dark:from-blue-500/30 dark:via-indigo-500/20 dark:to-sky-400/25",
    text: "text-blue-700 dark:text-blue-200",
    ring: "ring-blue-500/25 dark:ring-blue-400/30",
  },
  {
    bg: "bg-gradient-to-br from-emerald-500/20 via-teal-500/15 to-cyan-500/25 dark:from-emerald-500/30 dark:via-teal-500/20 dark:to-cyan-400/25",
    text: "text-emerald-700 dark:text-emerald-200",
    ring: "ring-emerald-500/25 dark:ring-emerald-400/30",
  },
  {
    bg: "bg-gradient-to-br from-violet-500/20 via-purple-500/15 to-fuchsia-500/25 dark:from-violet-500/30 dark:via-purple-500/20 dark:to-fuchsia-400/25",
    text: "text-violet-700 dark:text-violet-200",
    ring: "ring-violet-500/25 dark:ring-violet-400/30",
  },
  {
    bg: "bg-gradient-to-br from-amber-500/20 via-orange-500/15 to-yellow-500/25 dark:from-amber-500/30 dark:via-orange-500/20 dark:to-yellow-400/25",
    text: "text-amber-800 dark:text-amber-200",
    ring: "ring-amber-500/25 dark:ring-amber-400/30",
  },
  {
    bg: "bg-gradient-to-br from-rose-500/20 via-pink-500/15 to-red-500/25 dark:from-rose-500/30 dark:via-pink-500/20 dark:to-red-400/25",
    text: "text-rose-700 dark:text-rose-200",
    ring: "ring-rose-500/25 dark:ring-rose-400/30",
  },
  {
    bg: "bg-gradient-to-br from-cyan-500/20 via-sky-500/15 to-blue-500/25 dark:from-cyan-500/30 dark:via-sky-500/20 dark:to-blue-400/25",
    text: "text-cyan-800 dark:text-cyan-200",
    ring: "ring-cyan-500/25 dark:ring-cyan-400/30",
  },
  {
    bg: "bg-gradient-to-br from-orange-500/20 via-rose-500/15 to-amber-500/25 dark:from-orange-500/30 dark:via-rose-500/20 dark:to-amber-400/25",
    text: "text-orange-800 dark:text-orange-200",
    ring: "ring-orange-500/25 dark:ring-orange-400/30",
  },
  {
    bg: "bg-gradient-to-br from-lime-500/20 via-emerald-500/15 to-green-500/25 dark:from-lime-500/25 dark:via-emerald-500/20 dark:to-green-400/25",
    text: "text-lime-800 dark:text-lime-200",
    ring: "ring-lime-500/25 dark:ring-lime-400/30",
  },
] as const;

const SIZE_CLASSES = {
  xs: "h-5 w-5 text-[9px]",
  sm: "h-6 w-6 text-[10px]",
  md: "h-7 w-7 text-[11px]",
  lg: "h-8 w-8 text-xs",
  xl: "h-10 w-10 text-sm",
} as const;

export type UserAvatarSize = keyof typeof SIZE_CLASSES;

export function getUserInitials(name?: string | null): string {
  const cleaned = (name ?? "").trim();
  if (!cleaned) return "?";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function getAvatarPigment(seed?: string | null) {
  const key = (seed ?? "").trim().toLowerCase() || "studio";
  return STUDIO_PIGMENTS[hashSeed(key) % STUDIO_PIGMENTS.length];
}

export interface UserAvatarProps {
  name?: string | null;
  /** Stable identifier (userId, email, or name) used to deterministically pick the pigment. */
  seed?: string | null;
  avatarUrl?: string | null;
  size?: UserAvatarSize;
  shape?: "circle" | "rounded";
  title?: string;
  className?: string;
}

export function UserAvatar({
  name,
  seed,
  avatarUrl,
  size = "md",
  shape = "circle",
  title,
  className,
}: UserAvatarProps) {
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const trimmedUrl = avatarUrl?.trim() || null;
  const showImage = Boolean(trimmedUrl) && !imgFailed;
  const pigment = getAvatarPigment(seed || name);
  const initials = getUserInitials(name);
  const radiusClass = shape === "rounded" ? "rounded-lg" : "rounded-full";

  return (
    <span
      title={title ?? (name || undefined)}
      aria-label={name ? `${name} avatar` : undefined}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden font-semibold tracking-[-0.02em] select-none ring-1 ring-inset",
        SIZE_CLASSES[size],
        radiusClass,
        showImage
          ? "bg-muted ring-border/70"
          : cn(
              pigment.bg,
              pigment.text,
              pigment.ring,
              "shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
            ),
        className
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={trimmedUrl as string}
          alt={name ?? ""}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        initials
      )}
    </span>
  );
}

export interface AvatarGroupPerson {
  id: string;
  name: string;
  avatarUrl?: string | null;
  subtitle?: string;
}

export function UserAvatarGroup({
  people,
  max = 3,
  size = "sm",
  ringClassName = "ring-2 ring-card",
  className,
}: {
  people: AvatarGroupPerson[];
  max?: number;
  size?: UserAvatarSize;
  ringClassName?: string;
  className?: string;
}) {
  const visible = people.slice(0, max);
  const overflow = Math.max(0, people.length - visible.length);

  if (people.length === 0) return null;

  return (
    <div
      className={cn("flex items-center -space-x-1.5", className)}
      aria-label={`${people.length} members`}
    >
      {visible.map((person) => (
        <UserAvatar
          key={person.id}
          name={person.name}
          seed={person.id}
          avatarUrl={person.avatarUrl}
          size={size}
          title={
            person.subtitle
              ? `${person.name} (${person.subtitle})`
              : person.name
          }
          className={ringClassName}
        />
      ))}
      {overflow > 0 && (
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-full border border-border bg-muted font-medium text-muted-foreground",
            SIZE_CLASSES[size],
            ringClassName
          )}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}
