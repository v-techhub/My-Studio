import { ArrowRight } from "lucide-react";

const studioMarks = [
  { name: "Studio Kova", mark: "◆" },
  { name: "Northstar", mark: "✦" },
  { name: "Framecraft", mark: "▣" },
  { name: "Monolith", mark: "▲" },
  { name: "Vektor", mark: "◉" },
  { name: "Atelier", mark: "❖" },
  { name: "Solstice", mark: "◐" },
  { name: "Linearity", mark: "◩" },
];

export function LogoStrip() {
  return (
    <section className="border-b border-border">
      <div className="py-10 text-center">
        <p className="text-xs font-medium tracking-tight text-muted-foreground">
          Built for independent studios &amp; modern freelancers
        </p>
      </div>

      <div className="grid grid-cols-2 border-t border-border sm:grid-cols-4">
        {studioMarks.map((item, idx) => (
          <a
            key={item.name}
            href="#features"
            className={`group relative flex h-28 flex-col items-center justify-center border-b border-border px-4 transition-colors ${
              idx % 2 === 0 ? "border-r" : "sm:border-r"
            } ${(idx + 1) % 4 === 0 ? "sm:border-r-0" : ""} ${
              idx >= 4 ? "sm:border-b-0" : ""
            } ${idx >= 6 ? "border-b-0" : ""}`}
          >
            {/* Logo glides upward smoothly on hover while remaining visible */}
            <div className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground transition-transform duration-200 ease-out group-hover:-translate-y-2.5">
              <span className="text-sm opacity-90" aria-hidden="true">
                {item.mark}
              </span>
              <span>{item.name}</span>
            </div>

            {/* "Learn More ->" slides up cleanly directly beneath the logo */}
            <span className="pointer-events-none absolute bottom-5 inline-flex translate-y-2 items-center gap-1 text-[11px] font-medium text-foreground opacity-0 transition-all duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100">
              Learn More <ArrowRight className="h-3 w-3" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
