"use client";

import { motion, AnimatePresence } from "motion/react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AuthToastMessage {
  id: number;
  type: "error" | "success";
  text: string;
}

export function AuthToast({ toast }: { toast: AuthToastMessage | null }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-5 z-50 flex justify-center px-4"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 460, damping: 30 }}
            className={cn(
              "pointer-events-auto inline-flex items-center gap-2 rounded-lg border bg-white/95 px-4 py-2 text-xs font-medium shadow-[0_10px_30px_-10px_rgba(15,23,42,0.16)] backdrop-blur-md dark:bg-zinc-900/95",
              toast.type === "error"
                ? "border-red-200 text-red-600 dark:border-red-900/70 dark:text-red-400"
                : "border-emerald-200 text-emerald-600 dark:border-emerald-900/70 dark:text-emerald-400"
            )}
          >
            {toast.type === "error" ? (
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
