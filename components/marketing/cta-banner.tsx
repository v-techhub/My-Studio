import Link from "next/link";
import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";

export function CtaBanner() {
  return (
    <section className="border-b border-border p-4 sm:p-6">
      <BlurFade inView>
      <div
        className="relative overflow-hidden rounded-xl border border-blue-500/20 px-6 py-16 text-center shadow-[0_20px_50px_-20px_rgba(37,99,235,0.45)] sm:px-12 sm:py-22"
        style={{
          background:
            "linear-gradient(135deg, #2563eb 0%, #1d4ed8 55%, #2563eb 100%)",
        }}
      >
        <BorderBeam size={220} duration={8} colorFrom="#ffffff" colorTo="#93c5fd" />
        {/* Subtle geometric wireframe pill & diagonal line accents matching reference */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 360"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        >
          <rect
            x="160"
            y="36"
            width="680"
            height="168"
            rx="84"
            fill="none"
            stroke="white"
            strokeWidth="1.2"
          />
          <line
            x1="0"
            y1="204"
            x2="1000"
            y2="204"
            stroke="white"
            strokeWidth="1"
            strokeOpacity="0.6"
          />
          <line
            x1="740"
            y1="204"
            x2="600"
            y2="360"
            stroke="white"
            strokeWidth="1.2"
          />
          <line
            x1="740"
            y1="204"
            x2="740"
            y2="360"
            stroke="white"
            strokeWidth="1"
            strokeOpacity="0.5"
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-xl">
          <h2 className="text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl sm:leading-[1.08]">
            Organize.
            <br />
            Collaborate. Ship.
          </h2>

          <div className="mt-8 flex flex-col items-center justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-full bg-white px-7 text-xs font-semibold text-zinc-950 shadow-md transition hover:bg-blue-50 sm:text-sm"
            >
              Start Your Workspace Free Today
            </Link>
            <span className="text-xs text-blue-100/90">
              Free for solo freelancers, no credit card required
            </span>
          </div>
        </div>
      </div>
      </BlurFade>
    </section>
  );
}
