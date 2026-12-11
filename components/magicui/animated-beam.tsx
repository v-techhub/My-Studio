"use client";

import * as React from "react";
import { motion } from "motion/react";

/**
 * Magic UI-style curved SVG beam with a luminous traveling gradient pulse.
 * Renders cleanly inside a fixed viewBox container so paths stay razor-sharp
 * across any screen size without ResizeObserver layout jitter.
 */
export function AnimatedBeamPath({
  d,
  delay = 0,
  duration = 2.6,
  gradientId,
  colorStart = "#60a5fa",
  colorStop = "#2563eb",
  reverse = false,
}: {
  d: string;
  delay?: number;
  duration?: number;
  gradientId: string;
  colorStart?: string;
  colorStop?: string;
  reverse?: boolean;
}) {
  return (
    <>
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.16"
        strokeLinecap="round"
      />
      <path
        d={d}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <defs>
        <motion.linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          initial={{
            x1: reverse ? "110%" : "-20%",
            x2: reverse ? "90%" : "0%",
          }}
          animate={{
            x1: reverse ? ["110%", "-20%"] : ["-20%", "110%"],
            x2: reverse ? ["90%", "-40%"] : ["0%", "130%"],
          }}
          transition={{
            repeat: Infinity,
            repeatDelay: 0.4,
            duration,
            delay,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          <stop offset="0%" stopColor={colorStart} stopOpacity="0" />
          <stop offset="25%" stopColor={colorStart} stopOpacity="1" />
          <stop offset="65%" stopColor={colorStop} stopOpacity="1" />
          <stop offset="100%" stopColor={colorStop} stopOpacity="0" />
        </motion.linearGradient>
      </defs>
    </>
  );
}
