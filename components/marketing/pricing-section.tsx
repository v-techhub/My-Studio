"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";
import { cn } from "@/lib/utils";

const tiers = [
  {
    name: "Free",
    badge: null,
    monthly: 0,
    yearly: 0,
    description: "Perfect for independent freelancers getting started.",
    cta: "Start Free",
    ctaHref: "/login",
    variant: "outline" as const,
    highlighted: false,
    features: [
      "Central freelancer dashboard",
      "Client profiles & private invite links",
      "Real-time project messaging",
      "Shared tasks & private file storage",
    ],
  },
  {
    name: "Studio",
    badge: "Popular",
    monthly: 12,
    yearly: 10,
    description: "Ideal for busy solo studios managing multiple active clients.",
    cta: "Start Free Preview",
    ctaHref: "/login",
    variant: "primary" as const,
    highlighted: true,
    features: [
      "Everything in Free",
      "Unlimited active client projects",
      "Expanded private file storage",
      "Multiple client participants per project",
      "Full project activity timeline",
      "Priority email digest notifications",
      "Custom workspace domain (coming soon)",
      "Priority support",
    ],
  },
  {
    name: "Agency",
    badge: null,
    monthly: 24,
    yearly: 19,
    description: "Built for small creative teams collaborating with clients.",
    cta: "Join Waitlist",
    ctaHref: "/login",
    variant: "dark" as const,
    highlighted: false,
    features: [
      "Everything in Studio",
      "Multiple team members per workspace",
      "Role-based workspace permissions",
      "Dedicated client portal branding",
      "Automated backups & audit history",
    ],
  },
];

export function PricingSection() {
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("monthly");

  return (
    <section id="pricing" className="border-b border-border">
      {/* Header */}
      <BlurFade inView className="border-b border-border px-4 pt-14 pb-12 text-center sm:px-8">
        <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
          Pricing that scales with you
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground sm:text-base">
          Start completely free for your solo freelance workflow. Upgrade only
          when your studio grows.
        </p>
      </BlurFade>

      {/* Billing Toggle straddling the horizontal divider */}
      <div className="relative flex justify-center">
        <div className="-mt-5 inline-flex items-center rounded-full border border-border bg-background p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={cn(
              "relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              billing === "monthly"
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {billing === "monthly" && (
              <motion.span
                layoutId="billing-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-full bg-muted shadow-2xs"
              />
            )}
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling("yearly")}
            className={cn(
              "relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              billing === "yearly"
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {billing === "yearly" && (
              <motion.span
                layoutId="billing-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-full bg-muted shadow-2xs"
              />
            )}
            Yearly
            <span className="rounded-full bg-blue-500/12 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
              -20%
            </span>
          </button>
        </div>
      </div>

      {/* 3-Column Pricing Grid */}
      <div className="grid grid-cols-1 gap-5 px-6 pt-10 pb-16 sm:px-10 lg:grid-cols-3">
        {tiers.map((tier, idx) => {
          const price = billing === "monthly" ? tier.monthly : tier.yearly;
          return (
            <BlurFade
              key={tier.name}
              inView
              delay={idx * 0.08}
              className={cn(
                "relative flex flex-col justify-between overflow-hidden rounded-2xl border p-6 sm:p-7",
                tier.highlighted
                  ? "border-border bg-card shadow-[0_14px_40px_-14px_rgba(15,23,42,0.14)] dark:shadow-[0_14px_40px_-14px_rgba(0,0,0,0.7)]"
                  : "border-border/80 bg-surface"
              )}
            >
              {tier.highlighted && (
                <BorderBeam size={180} duration={7} colorFrom="#3b82f6" colorTo="#93c5fd" />
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {tier.name}
                  </h3>
                  {tier.badge && (
                    <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                      {tier.badge}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-tight text-foreground">
                    ${price}
                  </span>
                  <span className="text-xs text-muted-foreground">/month</span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {tier.description}
                </p>

                <Link
                  href={tier.ctaHref}
                  className={cn(
                    "mt-6 inline-flex h-10 w-full items-center justify-center rounded-full text-xs font-medium transition",
                    tier.variant === "primary" &&
                      "bg-blue-600 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25),0_2px_8px_-2px_rgba(37,99,235,0.5)] hover:bg-blue-700",
                    tier.variant === "dark" &&
                      "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200",
                    tier.variant === "outline" &&
                      "border border-border bg-background text-foreground hover:bg-muted"
                  )}
                >
                  {tier.cta}
                </Link>

                <ul className="mt-6 space-y-2.5 border-t border-border/80 pt-5">
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-xs text-muted-foreground"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </BlurFade>
          );
        })}
      </div>
    </section>
  );
}
