import { cn } from "@/lib/utils";

export function BrandLogo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28)]">
        <svg
          width="16"
          height="16"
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
          <circle cx="19.5" cy="16.5" r="2" fill="currentColor" />
        </svg>
      </span>
      {showWordmark && (
        <span className="text-[15px] font-semibold tracking-tight text-foreground">
          MYStudio
        </span>
      )}
    </span>
  );
}
