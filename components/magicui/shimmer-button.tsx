"use client";

import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export function ShimmerButton({
  children,
  className,
  shimmerColor = "rgba(255, 255, 255, 0.65)",
  onClick,
  disabled,
  type = "button",
}: {
  children: React.ReactNode;
  className?: string;
  shimmerColor?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.975 }}
      className={cn(
        "group relative inline-flex h-10 items-center justify-center overflow-hidden rounded-xl px-5 text-xs font-medium text-white shadow-md transition disabled:opacity-60 cursor-pointer",
        className
      )}
    >
      {/* Rotating specular shimmer sheen */}
      <motion.span
        aria-hidden="true"
        animate={{ x: ["-140%", "220%"] }}
        transition={{
          repeat: Infinity,
          repeatDelay: 1.8,
          duration: 1.4,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute inset-y-0 -left-10 w-16 -skew-x-24 opacity-50 blur-[2px]"
        style={{
          background: `linear-gradient(90deg, transparent, ${shimmerColor}, transparent)`,
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </motion.button>
  );
}
