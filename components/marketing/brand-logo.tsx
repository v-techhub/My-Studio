import { cn } from "@/lib/utils";

export function BrandLogo({
  className,
  showWordmark = true,
  iconClassName,
}: {
  className?: string;
  showWordmark?: boolean;
  iconClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <span
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-[#09090b] shadow-xs dark:border-white/15",
          iconClassName
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mystudio-logo.jpg"
          alt="MYStudio"
          className="h-full w-full object-cover"
        />
      </span>
      {showWordmark && (
        <span className="text-[15px] font-semibold tracking-tight text-foreground">
          MYStudio
        </span>
      )}
    </span>
  );
}
