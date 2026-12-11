"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDown } from "lucide-react";
import { BlurFade } from "@/components/ui/blur-fade";
import { cn } from "@/lib/utils";

const faqs = [
  {
    q: "What is MYStudio?",
    a: "MYStudio is a minimalist client collaboration and project workspace built for independent freelancers. It brings project messaging, shared tasks, and private file sharing into one organized place so you can stop juggling WhatsApp, Google Drive, Trello, and email.",
  },
  {
    q: "How does client onboarding work?",
    a: "Create a project, generate a private invitation link, and send it to your client. They verify their email, accept the invitation, and land directly inside their assigned project workspace — no complicated dashboard or setup required.",
  },
  {
    q: "Can clients see my other projects or clients?",
    a: "Never. Every table is protected by database-level Row Level Security. Clients are scoped strictly to the individual project they were invited to and cannot view your dashboard, other clients, or unrelated projects.",
  },
  {
    q: "How are project files secured?",
    a: "All uploaded project files are stored in private buckets — never public URLs. Downloads are authorized on the server and served through short-lived signed URLs accessible only to verified project participants.",
  },
  {
    q: "Is MYStudio free for solo freelancers?",
    a: "Yes. The core solo freelancer workflow — dashboard, clients, project workspaces, private invite links, real-time messaging, tasks, and private files — is free to start with no credit card required.",
  },
  {
    q: "Does MYStudio include invoicing or AI features?",
    a: "Not in the MVP. MYStudio is intentionally focused on doing client communication, task tracking, and file sharing exceptionally well without bloated menus or unnecessary distractions.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  return (
    <section id="faq" className="border-b border-border">
      <BlurFade inView className="border-b border-border px-4 py-14 text-center sm:px-8">
        <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
          Frequently Asked Questions
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground sm:text-base">
          Answers to common questions about MYStudio and how it works. If you
          have any other questions, please don&apos;t hesitate to reach out.
        </p>
      </BlurFade>

      {/* Separated floating card accordion matching the reference */}
      <div className="mx-auto max-w-2xl px-6 py-12 sm:py-16">
        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className={cn(
                    "flex w-full items-center justify-between gap-4 rounded-lg border bg-card px-5 py-3.5 text-left text-sm font-medium text-foreground transition-colors cursor-pointer",
                    isOpen
                      ? "border-zinc-300 shadow-2xs dark:border-zinc-700"
                      : "border-border hover:bg-surface"
                  )}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                      isOpen && "rotate-180 text-foreground"
                    )}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2 rounded-lg border border-border bg-surface/80 px-5 py-4 text-xs leading-relaxed text-foreground/85 sm:text-[13.5px]">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
