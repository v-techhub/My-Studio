"use client";

import * as React from "react";
import { motion, useAnimationControls } from "motion/react";

export function AuthCard({
  title,
  subtitle,
  showLogo = false,
  shakeKey = 0,
  children,
}: {
  title: string;
  subtitle: string;
  showLogo?: boolean;
  shakeKey?: number;
  children: React.ReactNode;
}) {
  const controls = useAnimationControls();

  React.useEffect(() => {
    if (shakeKey === 0) return;

    // Damped spring-like horizontal physics shake (feels tactile like macOS login)
    void controls.start({
      x: [0, -13, 11, -8.5, 6, -3.5, 1.8, -0.6, 0],
      rotate: [0, -0.65, 0.55, -0.4, 0.25, -0.12, 0, 0, 0],
      transition: {
        duration: 0.52,
        ease: [0.36, 0.07, 0.19, 0.97],
        times: [0, 0.12, 0.26, 0.4, 0.55, 0.7, 0.83, 0.93, 1],
      },
    });
  }, [shakeKey, controls]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className="w-full max-w-[392px]"
    >
      <motion.div
        animate={controls}
        className="w-full rounded-2xl border border-zinc-200/80 bg-white/95 p-7 shadow-[0_22px_60px_-20px_rgba(15,23,42,0.14)] backdrop-blur-md sm:p-8 dark:border-zinc-800/90 dark:bg-zinc-950/90 dark:shadow-[0_22px_60px_-20px_rgba(0,0,0,0.75)]"
      >
        <div className="flex flex-col items-center text-center">
          {showLogo && (
            <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M4 17V7L10 13L16 7V17"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="19.5" cy="16.5" r="2" fill="#3b82f6" />
              </svg>
            </div>
          )}

          <h1 className="text-[22px] font-semibold tracking-[-0.03em] text-foreground">
            {title}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        </div>

        <div className="mt-6">{children}</div>
      </motion.div>
    </motion.div>
  );
}
