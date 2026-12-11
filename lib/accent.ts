export type AccentColor = "blue" | "charcoal" | "emerald" | "indigo";

export interface AccentTokens {
  key: AccentColor;
  label: string;
  swatch: string;
  bg: string;
  bgHover: string;
  soft: string;
  border: string;
  text: string;
  dot: string;
  glow: string;
}

export const ACCENT_MAP: Record<AccentColor, AccentTokens> = {
  blue: {
    key: "blue",
    label: "Royal Blue",
    swatch: "bg-blue-600",
    bg: "bg-blue-600 text-white",
    bgHover: "hover:bg-blue-700",
    soft: "bg-blue-500/12",
    border: "border-blue-500/40",
    text: "text-blue-600 dark:text-blue-400",
    dot: "bg-blue-500",
    glow: "rgba(37, 99, 235, 0.28)",
  },
  charcoal: {
    key: "charcoal",
    label: "Monochrome",
    swatch: "bg-zinc-900 dark:bg-zinc-100",
    bg: "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950",
    bgHover: "hover:bg-zinc-800 dark:hover:bg-zinc-200",
    soft: "bg-zinc-500/12",
    border: "border-zinc-500/40",
    text: "text-zinc-900 dark:text-zinc-100",
    dot: "bg-zinc-900 dark:bg-zinc-100",
    glow: "rgba(161, 161, 170, 0.2)",
  },
  emerald: {
    key: "emerald",
    label: "Deep Emerald",
    swatch: "bg-emerald-600",
    bg: "bg-emerald-600 text-white",
    bgHover: "hover:bg-emerald-700",
    soft: "bg-emerald-500/12",
    border: "border-emerald-500/40",
    text: "text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
    glow: "rgba(16, 185, 129, 0.24)",
  },
  indigo: {
    key: "indigo",
    label: "Studio Indigo",
    swatch: "bg-indigo-600",
    bg: "bg-indigo-600 text-white",
    bgHover: "hover:bg-indigo-700",
    soft: "bg-indigo-500/12",
    border: "border-indigo-500/40",
    text: "text-indigo-600 dark:text-indigo-400",
    dot: "bg-indigo-500",
    glow: "rgba(99, 102, 241, 0.26)",
  },
};

export function resolveAccent(value?: string | null): AccentTokens {
  if (value && value in ACCENT_MAP) {
    return ACCENT_MAP[value as AccentColor];
  }
  return ACCENT_MAP.blue;
}
