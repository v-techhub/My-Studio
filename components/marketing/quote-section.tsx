import { BlurFade } from "@/components/ui/blur-fade";

export function QuoteSection() {
  return (
    <section className="border-b border-border px-6 py-16 sm:px-12 sm:py-20">
      <BlurFade inView className="mx-auto max-w-2xl text-center">
        <blockquote className="text-lg font-medium leading-relaxed tracking-tight text-foreground sm:text-xl">
          &ldquo;MYStudio replaced four messy tools overnight. My clients click
          one private link, see every deliverable and task immediately, and our
          feedback stays completely organized from kickoff to launch.&rdquo;
        </blockquote>
        <div className="mt-6 inline-flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-xs font-semibold text-foreground">
            AJ
          </div>
          <div className="text-left">
            <div className="text-sm font-semibold text-foreground">
              Alex Johnson
            </div>
            <div className="text-xs text-muted-foreground">
              Independent Product Designer
            </div>
          </div>
        </div>
      </BlurFade>
    </section>
  );
}
