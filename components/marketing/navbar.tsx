"use client";

import * as React from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Moon, Sun, Menu, X } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./brand-logo";

const navItems = [
  { label: "Home", href: "#hero", id: "hero" },
  { label: "How it Works", href: "#bento", id: "bento" },
  { label: "Features", href: "#features", id: "features" },
  { label: "Pricing", href: "#pricing", id: "pricing" },
];

export function Navbar({ authSlot }: { authSlot?: React.ReactNode }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [activeId, setActiveId] = React.useState("hero");
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <header className="sticky top-4 z-50 mx-auto w-full max-w-3xl px-4">
      <div className="flex h-13 items-center justify-between rounded-full border border-border/80 bg-background/85 px-2.5 pl-4 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.08)] backdrop-blur-md dark:bg-zinc-900/80 dark:shadow-[0_2px_20px_-4px_rgba(0,0,0,0.5)]">
        <Link href="#hero" className="shrink-0">
          <BrandLogo />
        </Link>

        {/* Center pill navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-0.5 md:flex"
        >
          {navItems.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setActiveId(item.id)}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full border border-border/80 bg-muted/70 shadow-2xs"
                  />
                )}
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1.5">
          {authSlot ?? (
            <Link
              href="/login"
              className="hidden h-8 items-center justify-center rounded-full bg-blue-600 px-4 text-[13px] font-medium text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25),0_1px_2px_0_rgba(37,99,235,0.35)] transition hover:bg-blue-700 sm:inline-flex"
            >
              Try for free
            </Link>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <Sun className="hidden h-3.5 w-3.5 dark:block" />
            <Moon className="h-3.5 w-3.5 dark:hidden" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="mt-2 rounded-2xl border border-border bg-background/95 p-3 shadow-lg backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => {
                  setActiveId(item.id);
                  setMobileOpen(false);
                }}
                className={cn(
                  "rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                  activeId === item.id
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex gap-2 border-t border-border pt-2.5">
              <Link
                href="/login"
                className="flex h-9 flex-1 items-center justify-center rounded-full bg-blue-600 text-sm font-medium text-white hover:bg-blue-700"
              >
                Try for free
              </Link>
              <Link
                href="/login"
                className="flex h-9 flex-1 items-center justify-center rounded-full border border-border text-sm font-medium text-foreground hover:bg-muted"
              >
                Log in
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
