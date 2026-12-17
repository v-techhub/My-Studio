"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { playTaskComplete, playUiTick } from "@/lib/audio/sound-cues";

type PixelDot = {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
};

const SUPPORT_EMAIL = "officialvictoradeshina@gmail.com";
const OWNER_URL = "https://victor-adeshina.vercel.app/";

const footerLinks = {
  Product: [
    { label: "Overview", href: "#hero" },
    { label: "How it Works", href: "#bento" },
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
  ],
  Workspace: [
    { label: "Client Portals", href: "#features" },
    { label: "Log in", href: "/login" },
    { label: "Get Started", href: "/signup" },
    { label: "FAQ", href: "#faq" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Meet the Maker", href: OWNER_URL, external: true },
  ],
};

export function Footer() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = React.useState(false);
  const { resolvedTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      playTaskComplete();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${SUPPORT_EMAIL}`;
    }
  }

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dots: PixelDot[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isInView = true;

    const pointer = { x: -9999, y: -9999, active: false };

    function sampleTextPixels() {
      if (!canvas || !container || !ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth;
      height = Math.max(136, Math.min(220, Math.round(width * 0.21)));

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d");
      if (!octx) return;

      const label = "SHIPDESK";
      const fontSize = Math.min(height * 0.72, width / (label.length * 0.64));
      octx.clearRect(0, 0, width, height);
      octx.fillStyle = "#ffffff";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.font = `700 ${Math.round(fontSize)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
      octx.fillText(label, width / 2, height * 0.54);

      const img = octx.getImageData(0, 0, width, height).data;
      const gap = width < 640 ? 5 : 6;
      const nextDots: PixelDot[] = [];

      for (let y = 0; y < height; y += gap) {
        for (let x = 0; x < width; x += gap) {
          const alpha = img[(y * width + x) * 4 + 3];
          if (alpha > 105) {
            nextDots.push({
              baseX: x,
              baseY: y,
              x,
              y,
              vx: 0,
              vy: 0,
              phase:
                (x / Math.max(width, 1)) * Math.PI * 3 + Math.random() * 0.8,
            });
          }
        }
      }

      dots = nextDots;
    }

    sampleTextPixels();
    if (document.fonts?.ready) {
      void document.fonts.ready.then(sampleTextPixels);
    }

    const resizeObserver = new ResizeObserver(sampleTextPixels);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(container);

    function onPointerMove(e: PointerEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }

    function onPointerLeave() {
      pointer.active = false;
    }

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);

    const isLight = resolvedTheme === "light";

    function render(time: number) {
      if (!ctx) return;
      if (isInView) {
        ctx.clearRect(0, 0, width, height);
        const t = time * 0.0022;
        const size = width < 640 ? 2.6 : 3.1;
        const interactRadius = 96;

        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          let heat = 0;

          if (!reducedMotion.matches && pointer.active) {
            const dx = d.x - pointer.x;
            const dy = d.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < interactRadius && dist > 0.01) {
              const force = (1 - dist / interactRadius) * 3.4;
              d.vx += (dx / dist) * force;
              d.vy += (dy / dist) * force;
              heat = 1 - dist / interactRadius;
            }
          }

          d.vx += (d.baseX - d.x) * 0.095;
          d.vy += (d.baseY - d.y) * 0.095;
          d.vx *= 0.82;
          d.vy *= 0.82;
          d.x += d.vx;
          d.y += d.vy;

          const wave = reducedMotion.matches
            ? 0.3
            : 0.22 + 0.22 * Math.pow((Math.sin(d.phase - t) + 1) * 0.5, 2);

          if (heat > 0.04) {
            const alpha = Math.min(1, wave + heat * 0.78);
            ctx.fillStyle = isLight
              ? `rgba(37, 99, 235, ${alpha.toFixed(3)})`
              : `rgba(96, 165, 250, ${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = isLight
              ? `rgba(24, 24, 27, ${(wave * 0.85).toFixed(3)})`
              : `rgba(255, 255, 255, ${wave.toFixed(3)})`;
          }

          ctx.fillRect(d.x, d.y, size, size);
        }
      }

      if (!reducedMotion.matches) {
        rafId = window.requestAnimationFrame(render);
      }
    }

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [resolvedTheme]);

  return (
    <footer
      id="contact"
      className="relative mt-6 scroll-mt-16 overflow-hidden border-t border-border/70 bg-surface/40 dark:border-white/[0.06] dark:bg-[#080808]"
    >
      {/* Subtle radial top ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,rgba(59,130,246,0.08),transparent)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 pt-14 sm:px-8 md:pt-16">
        {/* Unified Contact + Footer Header */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-10 md:flex-row md:items-end"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <BrandLogo />
              <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/80 px-3 py-1 font-mono text-[10.5px] text-muted-foreground dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-neutral-300">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>Calm client workspaces</span>
              </span>
            </div>

            <div>
              <h2 className="m-0 text-2xl font-semibold tracking-[-0.03em] text-foreground md:text-3xl">
                Ship client work without the chaos.
              </h2>
              <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-muted-foreground">
                One private portal per client for Gantt timelines, Kanban
                boards, real-time messaging, and encrypted files.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[12.5px] font-medium text-background shadow-xs transition-transform hover:scale-[1.02] active:scale-[0.97]"
              >
                <span>{copied ? "Email copied" : SUPPORT_EMAIL}</span>
                {copied ? (
                  <Check aria-hidden="true" className="size-3.5 text-emerald-400" />
                ) : (
                  <Copy aria-hidden="true" className="size-3.5" />
                )}
              </button>

              <Link
                href={OWNER_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playUiTick()}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background px-4 py-2 text-[12.5px] font-medium text-foreground transition hover:bg-surface active:scale-[0.97]"
              >
                <span>Meet the maker</span>
                <ArrowUpRight aria-hidden="true" className="size-3.5 text-muted-foreground" />
              </Link>
            </div>
          </div>

          {/* 3 Clean Link Columns */}
          <div className="grid grid-cols-3 gap-8 text-[13px]">
            {Object.entries(footerLinks).map(([heading, links]) => (
              <div key={heading} className="flex flex-col gap-2.5">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                  {heading}
                </span>
                {links.map((item) => {
                  const isExternal = "external" in item && item.external;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="inline-flex items-center gap-1 text-muted-foreground no-underline transition-colors hover:text-foreground"
                    >
                      <span>{item.label}</span>
                      {isExternal && (
                        <ArrowUpRight className="size-3 opacity-60" />
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Interactive Physics Pixel-Matrix Brand Backdrop */}
        <div
          ref={containerRef}
          className="relative -mx-2 cursor-crosshair select-none overflow-hidden"
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="block w-full"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-surface/90 to-transparent dark:from-[#080808]" />
        </div>

        {/* Bottom Hairline Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pb-8 pt-4 text-[11.5px] text-muted-foreground dark:border-white/[0.06]">
          <span>
            © 2026 ShipDesk · Built by{" "}
            <Link
              href={OWNER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Victor Adeshina
            </Link>
          </span>
          <span className="font-mono text-[11px] opacity-75">
            Hover the pixels above · shipdesk.space
          </span>
        </div>
      </div>
    </footer>
  );
}
