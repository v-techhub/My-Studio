"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Lightweight pointer-tracking spotlight card.
 * Updates CSS custom properties directly on the DOM node so mouse movement
 * runs at 60fps with zero React re-renders.
 */
export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgba(59, 130, 246, 0.10)",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  spotlightColor?: string;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    props.onPointerMove?.(e);
  };

  return (
    <div
      ref={ref}
      {...props}
      onPointerMove={handlePointerMove}
      style={{
        ...props.style,
        ["--spot-color" as string]: spotlightColor,
      }}
      className={cn(
        "group/spot relative overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs transition-[border-color,box-shadow,transform] duration-200 hover:border-foreground/20 hover:shadow-sm",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{
          background:
            "radial-gradient(260px circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--spot-color), transparent 72%)",
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
