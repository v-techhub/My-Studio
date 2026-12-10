type Testimonial = {
  quote: string;
  highlight: string;
  name: string;
  role: string;
  initials: string;
};

const columns: Testimonial[][] = [
  [
    {
      quote:
        "Switching our client projects to MYStudio cut back-and-forth WhatsApp messages in half. Everything stays tied to the right deliverable.",
      highlight: "MYStudio",
      name: "Alex Rivera",
      role: "Freelance Product Designer",
      initials: "AR",
    },
    {
      quote:
        "My clients love that they don't have to learn a bloated dashboard. They click the private invite link and see their exact project.",
      highlight: "private invite link",
      name: "Samantha Lee",
      role: "Brand Identity Designer",
      initials: "SL",
    },
    {
      quote:
        "Having shared tasks, live chat, and final files under one clean roof made my solo consultancy feel like a top-tier studio.",
      highlight: "one clean roof",
      name: "Raj Patel",
      role: "Full-Stack Consultant",
      initials: "RP",
    },
  ],
  [
    {
      quote:
        "No more hunting through Google Drive links or old email threads for logo assets. Every project file is organized and private.",
      highlight: "organized and private",
      name: "Emily Chen",
      role: "Creative Director",
      initials: "EC",
    },
    {
      quote:
        "The minimalist interface feels like Linear and Notion had a child built specifically for client work. Calm, fast, and zero clutter.",
      highlight: "zero clutter",
      name: "Michael Brown",
      role: "Independent Web Developer",
      initials: "MB",
    },
    {
      quote:
        "Assigning review tasks directly to clients with due dates keeps approvals moving without awkward follow-up emails.",
      highlight: "keeps approvals moving",
      name: "Linda Wu",
      role: "UX Strategist",
      initials: "LW",
    },
  ],
  [
    {
      quote:
        "I sent a MYStudio invite link to a non-technical founder and they were messaging and uploading brand briefs two minutes later.",
      highlight: "two minutes later",
      name: "Carlos Gomez",
      role: "Webflow & Next.js Freelancer",
      initials: "CG",
    },
    {
      quote:
        "Finally a workspace that respects boundaries — my clients only see their project, never my other clients or internal notes.",
      highlight: "only see their project",
      name: "Aisha Khan",
      role: "Design Systems Consultant",
      initials: "AK",
    },
    {
      quote:
        "MYStudio gave my freelance workflow a sense of polish that clients notice immediately on day one.",
      highlight: "sense of polish",
      name: "Tom Chen",
      role: "Frontend Architect",
      initials: "TC",
    },
  ],
  [
    {
      quote:
        "Replacing Trello, Drive, and WhatsApp with one focused workspace saved me hours of admin work every single week.",
      highlight: "one focused workspace",
      name: "Sofia Patel",
      role: "Independent Illustrator",
      initials: "SP",
    },
    {
      quote:
        "Real-time project messaging keeps feedback contextual. When a project wraps, every decision and file is neatly documented.",
      highlight: "neatly documented",
      name: "Jake Morrison",
      role: "Software Contractor",
      initials: "JM",
    },
    {
      quote:
        "Clean typography, fast loading, and dead-simple onboarding. Exactly what solo freelancers actually need.",
      highlight: "dead-simple onboarding",
      name: "Nadia Ali",
      role: "Product Consultant",
      initials: "NA",
    },
  ],
];

function TestimonialCard({ item }: { item: Testimonial }) {
  const parts = item.quote.split(item.highlight);
  return (
    <div className="rounded-xl border border-border bg-surface/75 p-5 shadow-2xs">
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        {parts.length > 1 ? (
          <>
            {parts[0]}
            <span className="font-medium text-blue-600 dark:text-blue-400">
              {item.highlight}
            </span>
            {parts.slice(1).join(item.highlight)}
          </>
        ) : (
          item.quote
        )}
      </p>
      <div className="mt-4 flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-[11px] font-semibold text-foreground">
          {item.initials}
        </div>
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-foreground">
            {item.name}
          </div>
          <div className="truncate text-[11px] text-muted-foreground">
            {item.role}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <section className="border-b border-border">
      <div className="border-b border-border px-4 py-14 text-center sm:px-8">
        <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
          Loved by Independent Creatives
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground sm:text-base">
          See how freelancers and solo consultants keep client work calm,
          transparent, and on schedule.
        </p>
      </div>

      {/* Multi-column vertical scrolling marquee with top/bottom fade masks */}
      <div className="relative h-[460px] overflow-hidden px-4 py-6 sm:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 bg-gradient-to-b from-background to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-background to-transparent"
        />

        <div className="grid h-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((col, colIdx) => {
            const reversed = colIdx % 2 === 1;
            const doubled = [...col, ...col];
            return (
              <div
                key={colIdx}
                className={`marquee-column overflow-hidden ${
                  colIdx >= 2 ? "hidden lg:block" : ""
                } ${colIdx === 1 ? "hidden sm:block" : ""}`}
              >
                <div
                  className={`flex flex-col gap-4 ${
                    reversed
                      ? "animate-marquee-vertical-reverse"
                      : "animate-marquee-vertical"
                  }`}
                >
                  {doubled.map((item, i) => (
                    <TestimonialCard key={`${item.name}-${i}`} item={item} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
