"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { resolveAccent } from "@/lib/accent";
import { cn } from "@/lib/utils";

export interface StudioToastItem {
  id: number;
  text: string;
  tone?: "default" | "error";
}

export function useStudioToast(durationMs = 2400) {
  const [toast, setToast] = React.useState<StudioToastItem | null>(null);
  const timerRef = React.useRef<number | null>(null);

  const showToast = React.useCallback(
    (text: string, tone: "default" | "error" = "default") => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setToast({ id: Date.now(), text, tone });
      timerRef.current = window.setTimeout(() => setToast(null), durationMs);
    },
    [durationMs]
  );

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return { toast, showToast };
}

export function StudioToast({
  toast,
  accentColor,
}: {
  toast: StudioToastItem | null;
  accentColor?: string | null;
}) {
  const palette = resolveAccent(accentColor);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium shadow-lg backdrop-blur-md",
            toast.tone === "error"
              ? "border-red-500/30 bg-red-950/90 text-red-200"
              : "border-border bg-popover/95 text-foreground"
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              toast.tone === "error" ? "bg-red-400" : palette.dot
            )}
          />
          {toast.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
