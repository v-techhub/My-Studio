"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Plus,
  UserPlus,
  Search,
  Bell,
  FolderKanban,
  LayoutDashboard,
  Users,
  BarChart3,
  Sparkles,
  Settings,
  ArrowRight,
  X,
} from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { UserAvatar } from "@/components/ui/user-avatar";
import { resolveAccent } from "@/lib/accent";
import { setSoundCuesEnabled } from "@/lib/audio/sound-cues";
import type { SidebarProjectLink } from "@/lib/dal/dashboard";
import { cn } from "@/lib/utils";

const QUICK_ROUTES = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, group: "Navigation" },
  { label: "Projects", href: "/projects", icon: FolderKanban, group: "Navigation" },
  { label: "Clients", href: "/clients", icon: Users, group: "Navigation" },
  { label: "Reports", href: "/reports", icon: BarChart3, group: "Navigation" },
  { label: "ShipDesk AI", href: "/ai", icon: Sparkles, group: "Navigation" },
  { label: "Settings", href: "/settings", icon: Settings, group: "Navigation" },
];

export function AppHeader({
  studioName,
  accentColor,
  isClientOnly = false,
  activeProjects = [],
  userId,
  userName,
  userAvatarUrl,
  soundCuesEnabled = true,
}: {
  studioName: string;
  accentColor?: string | null;
  isClientOnly?: boolean;
  activeProjects?: SidebarProjectLink[];
  userId?: string;
  userName?: string;
  userAvatarUrl?: string | null;
  soundCuesEnabled?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const palette = resolveAccent(accentColor);

  React.useEffect(() => {
    setSoundCuesEnabled(soundCuesEnabled);
  }, [soundCuesEnabled]);

  const [searchOpen, setSearchOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  // Cmd/Ctrl + K global shortcut
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close dropdown on outside click
  React.useEffect(() => {
    if (!searchOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [searchOpen]);

  const filteredProjects = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeProjects.slice(0, 5);
    return activeProjects
      .filter((p) => p.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [activeProjects, query]);

  const filteredRoutes = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = isClientOnly
      ? QUICK_ROUTES.filter((r) => r.href === "/dashboard" || r.href === "/projects" || r.href === "/settings")
      : QUICK_ROUTES;
    if (!q) return list;
    return list.filter((r) => r.label.toLowerCase().includes(q));
  }, [query, isClientOnly]);

  const navigateTo = (href: string) => {
    setSearchOpen(false);
    setQuery("");
    router.push(href);
  };

  const totalUnread = activeProjects.reduce((acc, p) => acc + (p.unreadCount || 0), 0);

  return (
    <header className="sticky top-0 z-30 flex h-13 shrink-0 items-center justify-between gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl backdrop-saturate-[180%] transition-[width,height] ease-linear supports-[backdrop-filter]:bg-background/72 sm:px-6">
      {/* Left: Sidebar Trigger + Relatio-style Global Search Pill */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <SidebarTrigger className="-ml-1 transition-transform duration-100 active:scale-[0.95]" />
        <Separator
          orientation="vertical"
          className="hidden data-[orientation=vertical]:h-4 sm:block"
        />

        <div ref={containerRef} data-tour-id="tour-search" className="relative w-full max-w-[300px]">
          <div
            className={cn(
              "flex h-8.5 items-center gap-2 rounded-xl border bg-surface/65 px-2.5 transition",
              searchOpen
                ? "border-foreground/30 bg-background ring-2 ring-foreground/5"
                : "border-border/70 hover:border-border"
            )}
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                if (!searchOpen) setSearchOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  if (filteredProjects[0]) {
                    navigateTo(`/projects/${filteredProjects[0].id}`);
                  } else if (filteredRoutes[0]) {
                    navigateTo(filteredRoutes[0].href);
                  }
                }
              }}
              placeholder="Search anything..."
              aria-label="Search workspace"
              className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            ) : (
              <kbd className="hidden shrink-0 items-center gap-0.5 rounded-md border border-border/80 bg-background px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
                ⌘K
              </kbd>
            )}
          </div>

          {/* Quick Jump Popover */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.99 }}
                transition={{ type: "spring", bounce: 0, duration: 0.2 }}
                className="absolute top-full left-0 z-50 mt-1.5 w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-border/80 bg-popover/95 p-1.5 shadow-xl backdrop-blur-xl backdrop-saturate-[180%]"
              >
                {filteredProjects.length > 0 && (
                  <div className="mb-1">
                    <div className="px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">
                      Projects
                    </div>
                    {filteredProjects.map((project) => (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => navigateTo(`/projects/${project.id}`)}
                        className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs text-popover-foreground transition hover:bg-accent hover:text-accent-foreground cursor-pointer"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                          <span className="truncate font-medium">{project.name}</span>
                        </span>
                        <ArrowRight className="h-3 w-3 shrink-0 opacity-45" />
                      </button>
                    ))}
                  </div>
                )}

                {filteredRoutes.length > 0 && (
                  <div>
                    <div className="px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">
                      Pages
                    </div>
                    {filteredRoutes.map((route) => {
                      const active = pathname.startsWith(route.href);
                      return (
                        <button
                          key={route.href}
                          type="button"
                          onClick={() => navigateTo(route.href)}
                          className={cn(
                            "flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition cursor-pointer",
                            active
                              ? "bg-accent font-medium text-accent-foreground"
                              : "text-popover-foreground hover:bg-accent/70"
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <route.icon className="h-3.5 w-3.5 text-muted-foreground" />
                            <span>{route.label}</span>
                          </span>
                          <ArrowRight className="h-3 w-3 opacity-40" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {filteredProjects.length === 0 && filteredRoutes.length === 0 && (
                  <div className="px-3 py-5 text-center text-xs text-muted-foreground">
                    No matches in {studioName}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: Notification Bell + User Avatar + Actions */}
      <div className="flex shrink-0 items-center gap-2">
        <Link
          href="/projects"
          data-tour-id="tour-notifications"
          title={totalUnread > 0 ? `${totalUnread} unread messages` : "Project activity"}
          aria-label="Notifications"
          className="relative inline-flex h-8 w-8 items-center justify-center rounded-xl border border-border/70 bg-background text-muted-foreground transition hover:bg-surface hover:text-foreground active:scale-[0.95]"
        >
          <Bell className="h-3.5 w-3.5" />
          {totalUnread > 0 && (
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 ring-2 ring-background" />
          )}
        </Link>

        {userName && (
          <Link
            href="/settings"
            title={`${userName} · Settings`}
            className="hidden items-center rounded-full transition hover:opacity-90 active:scale-[0.96] sm:inline-flex"
          >
            <UserAvatar
              name={userName}
              seed={userId ?? userName}
              avatarUrl={userAvatarUrl}
              size="sm"
            />
          </Link>
        )}

        {!isClientOnly && (
          <>
            <Link
              href="/clients?new=1"
              className="hidden h-8 items-center gap-1.5 rounded-xl border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground transition duration-150 hover:bg-surface active:scale-[0.97] md:inline-flex"
            >
              <UserPlus className="h-3.5 w-3.5 text-muted-foreground" />
              <span>New Client</span>
            </Link>
            <Link
              href="/projects?new=1"
              data-tour-id="tour-new-project"
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-xl px-3 text-xs font-medium shadow-2xs transition duration-150 active:scale-[0.97]",
                palette.bg,
                palette.bgHover
              )}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Project</span>
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
