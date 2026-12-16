"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, UserPlus } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { resolveAccent } from "@/lib/accent";
import { cn } from "@/lib/utils";

function resolveRouteTitle(pathname: string): string {
  if (pathname.startsWith("/clients")) return "Clients";
  if (pathname.startsWith("/projects")) return "Projects";
  if (pathname.startsWith("/settings")) return "Settings";
  return "Dashboard";
}

export function AppHeader({
  studioName,
  accentColor,
  isClientOnly = false,
}: {
  studioName: string;
  accentColor?: string | null;
  isClientOnly?: boolean;
}) {
  const pathname = usePathname();
  const title = resolveRouteTitle(pathname);
  const palette = resolveAccent(accentColor);

  return (
    <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-background/85 px-4 backdrop-blur-md transition-[width,height] ease-linear">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-1.5 data-[orientation=vertical]:h-4"
        />
        <span className="hidden truncate text-xs text-muted-foreground sm:inline">
          {studioName}
        </span>
        <span className="hidden text-xs text-muted-foreground/50 sm:inline">
          /
        </span>
        <span className="truncate text-xs font-medium text-foreground">
          {title}
        </span>
      </div>

      {!isClientOnly && (
        <div className="flex items-center gap-2">
          <Link
            href="/clients?new=1"
            className="hidden h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-[11.5px] font-medium text-muted-foreground transition hover:bg-surface hover:text-foreground sm:inline-flex"
          >
            <UserPlus className="h-3 w-3" />
            New Client
          </Link>
          <Link
            href="/projects?new=1"
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-md px-3 text-[11.5px] font-medium shadow-2xs transition",
              palette.bg,
              palette.bgHover
            )}
          >
            <Plus className="h-3 w-3" />
            New Project
          </Link>
        </div>
      )}
    </header>
  );
}
