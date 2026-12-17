import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, FileText, Mail } from "lucide-react";
import { BrandLogo } from "@/components/marketing/brand-logo";
import { cn } from "@/lib/utils";

export interface LegalSection {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export function LegalPageShell({
  activeDoc,
  badge,
  title,
  subtitle,
  effectiveDate,
  readTime,
  highlights,
  sections,
  contactEmail,
}: {
  activeDoc: "privacy" | "terms";
  badge: string;
  title: string;
  subtitle: string;
  effectiveDate: string;
  readTime: string;
  highlights: Array<{ label: string; text: string }>;
  sections: LegalSection[];
  contactEmail: string;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Frosted Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl backdrop-saturate-[180%]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="inline-flex items-center">
              <BrandLogo />
            </Link>
            <span className="hidden h-4 w-px bg-border sm:inline-block" />
            <nav
              aria-label="Legal documents"
              className="hidden items-center gap-1 rounded-[10px] bg-muted/70 p-[3px] sm:inline-flex dark:bg-white/[0.06]"
            >
              <Link
                href="/privacy"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-xs font-medium transition",
                  activeDoc === "privacy"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-xs font-medium transition",
                  activeDoc === "terms"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <FileText className="h-3.5 w-3.5" />
                Terms of Service
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border/80 bg-background px-3 text-xs font-medium text-muted-foreground transition hover:bg-surface hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back to ShipDesk</span>
              <span className="sm:hidden">Home</span>
            </Link>
            <Link
              href="/login"
              className="inline-flex h-8 items-center rounded-lg bg-foreground px-3 text-xs font-medium text-background transition hover:opacity-90"
            >
              Log in
            </Link>
          </div>
        </div>
      </header>

      {/* Main Editorial Container */}
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        {/* Hero Header */}
        <div className="border-b border-border/70 pb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-0.5 font-medium text-foreground">
              {activeDoc === "privacy" ? (
                <ShieldCheck className="h-3 w-3 text-emerald-500" />
              ) : (
                <FileText className="h-3 w-3 text-blue-500" />
              )}
              {badge}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              Last updated {effectiveDate}
            </span>
            <span className="text-border">·</span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {readTime}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {subtitle}
          </p>

          {/* Plain-English Highlights Strip */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-border/80 bg-card p-4 shadow-2xs"
              >
                <div className="font-mono text-[10.5px] font-semibold tracking-wider uppercase text-muted-foreground">
                  {item.label}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-foreground/90">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Sticky Table of Contents + Sections */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="sticky top-24 space-y-4">
              <div className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
                On this page
              </div>
              <nav aria-label="Table of contents" className="space-y-1">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground transition hover:bg-surface hover:text-foreground"
                  >
                    <span className="font-mono text-[10px] opacity-60">
                      {section.number}
                    </span>
                    <span className="truncate">{section.title}</span>
                  </a>
                ))}
              </nav>

              <div className="rounded-2xl border border-border/80 bg-surface/50 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Questions?</span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                  Reach our team directly and we&apos;ll respond within 2
                  business days.
                </p>
                <a
                  href={`mailto:${contactEmail}`}
                  className="mt-2.5 inline-flex font-mono text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  {contactEmail}
                </a>
              </div>
            </div>
          </aside>

          <article className="space-y-10 lg:col-span-8 xl:col-span-9">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 border-b border-border/60 pb-8 last:border-b-0"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-border bg-surface px-1.5 font-mono text-[10.5px] font-semibold text-muted-foreground">
                    {section.number}
                  </span>
                  <h2 className="text-lg font-semibold tracking-[-0.02em] text-foreground">
                    {section.title}
                  </h2>
                </div>

                <div className="mt-3.5 space-y-3 text-[13.5px] leading-7 text-muted-foreground">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2 rounded-xl border border-border/70 bg-card p-4 text-[13px] leading-relaxed text-foreground/90">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Bottom Legal Switcher Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/80 bg-surface/40 px-5 py-4 text-xs text-muted-foreground">
              <span>© 2026 ShipDesk (shipdesk.space). All rights reserved.</span>
              <div className="flex items-center gap-4">
                <Link
                  href="/privacy"
                  className={cn(
                    "transition hover:text-foreground",
                    activeDoc === "privacy" && "font-medium text-foreground"
                  )}
                >
                  Privacy Policy
                </Link>
                <Link
                  href="/terms"
                  className={cn(
                    "transition hover:text-foreground",
                    activeDoc === "terms" && "font-medium text-foreground"
                  )}
                >
                  Terms of Service
                </Link>
              </div>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
}
