"use client";

import * as React from "react";
import { motion } from "motion/react";
import {
  Check,
  Sparkles,
  Zap,
  Globe,
  BarChart3,
  ShieldCheck,
  Infinity as InfinityIcon,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { AiLiquidOrb } from "@/components/ai/ai-liquid-orb";
import { cn } from "@/lib/utils";

const PRO_FEATURES = [
  {
    icon: InfinityIcon,
    title: "Unlimited client workspaces & projects",
    desc: "Scale beyond the 5 active project starter limit with zero friction.",
  },
  {
    icon: Sparkles,
    title: "ShipDesk AI copilot (Early Access)",
    desc: "Draft project timelines, summarize threads, and spot blockers instantly.",
  },
  {
    icon: Globe,
    title: "Custom domain client portals",
    desc: "Host your workspace at portal.yourstudio.com with full white-label branding.",
  },
  {
    icon: BarChart3,
    title: "Advanced Reports & CSV/PDF exports",
    desc: "Share executive delivery analytics and client velocity decks in one click.",
  },
  {
    icon: ShieldCheck,
    title: "100 GB private file vault + priority delivery",
    desc: "Higher upload limits, version history, and dedicated Resend email routing.",
  },
];

export function UpgradeProModal({
  open,
  onOpenChange,
  studioName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studioName: string;
}) {
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("yearly");
  const [requested, setRequested] = React.useState(false);

  const price = billing === "yearly" ? 19 : 24;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[480px] overflow-hidden p-0">
        {/* Frosted Top Showcase with 3D Liquid Orb */}
        <div className="relative border-b border-border/70 bg-gradient-to-b from-blue-500/[0.06] via-violet-500/[0.04] to-transparent px-6 pt-6 pb-5">
          <div className="flex items-center gap-4">
            <AiLiquidOrb size={58} className="shrink-0" />
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-blue-600 dark:text-blue-400">
                <Zap className="h-2.5 w-2.5 fill-current" />
                ShipDesk Pro
              </div>
              <DialogTitle className="mt-1.5 text-lg font-semibold tracking-[-0.025em] text-foreground">
                Upgrade {studioName}
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-xs text-muted-foreground">
                Built for growing studios and client-first product teams.
              </DialogDescription>
            </div>
          </div>

          {/* Price + Apple Spring Billing Toggle */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-semibold tracking-[-0.03em] text-foreground">
                ${price}
              </span>
              <span className="text-xs text-muted-foreground">
                / studio / month
              </span>
            </div>

            <div className="inline-flex items-center rounded-[10px] bg-muted/75 p-[3px] dark:bg-white/[0.06]">
              {(
                [
                  { id: "monthly", label: "Monthly" },
                  { id: "yearly", label: "Yearly · -20%" },
                ] as const
              ).map((opt) => {
                const active = billing === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBilling(opt.id)}
                    className={cn(
                      "relative rounded-[7px] px-2.5 py-1 text-[11px] font-medium transition-colors active:scale-[0.97] cursor-pointer",
                      active
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="proBillingPill"
                        transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                        className="absolute inset-0 rounded-[7px] bg-background shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Features List */}
        <div className="space-y-3 px-6 py-5">
          {PRO_FEATURES.map((feat) => (
            <div key={feat.title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-surface text-foreground">
                <feat.icon className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-medium text-foreground">
                  {feat.title}
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                  {feat.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer CTA */}
        <div className="flex items-center justify-between gap-3 border-t border-border/70 bg-surface/40 px-6 py-4">
          <span className="text-[11px] text-muted-foreground">
            Cancel anytime · 14-day free trial
          </span>
          <button
            type="button"
            onClick={() => setRequested(true)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-medium shadow-xs transition active:scale-[0.97] cursor-pointer",
              requested
                ? "bg-emerald-600 text-white"
                : "bg-foreground text-background hover:opacity-90"
            )}
          >
            {requested ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Pro Early Access Requested</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Upgrade to Pro</span>
              </>
            )}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
