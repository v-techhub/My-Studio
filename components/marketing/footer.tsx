"use client";

import * as React from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { BrandLogo } from "./brand-logo";

const footerLinks = {
  Product: [
    { label: "Overview", href: "#hero" },
    { label: "How it Works", href: "#bento" },
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
  ],
  Workflow: [
    { label: "Client Portals", href: "#features" },
    { label: "Messaging", href: "#bento" },
    { label: "Task Tracking", href: "#bento" },
    { label: "Private Files", href: "#features" },
  ],
  Resources: [
    { label: "Log in", href: "/login" },
    { label: "FAQ", href: "#faq" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
};

function FlickeringFooterGrid() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const squareSize = 3;
    const gridGap = 4;
    const step = squareSize + gridGap;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    // Offscreen mask for giant text "Calm client workspaces"
    const draw = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      const cols = Math.ceil(w / step);
      const rows = Math.ceil(h / step);

      // Render text onto an offscreen canvas to sample pixel alpha
      const maskCanvas = document.createElement("canvas");
      maskCanvas.width = w;
      maskCanvas.height = h;
      const mctx = maskCanvas.getContext("2d");
      if (!mctx) return;

      const fontSize = Math.max(36, Math.min(82, Math.floor(w / 13.5)));
      mctx.font = `700 ${fontSize}px var(--font-geist-sans), system-ui, sans-serif`;
      mctx.textAlign = "center";
      mctx.textBaseline = "middle";
      mctx.fillStyle = "#000000";
      mctx.fillText("Calm client workspaces", w / 2, h / 2 + 8);
      const imageData = mctx.getImageData(0, 0, w, h).data;

      const isDark = resolvedTheme === "dark";
      const baseRgb = isDark ? "161, 161, 170" : "113, 113, 122";

      ctx.clearRect(0, 0, w, h);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * step;
          const y = r * step;
          const px = Math.min(w - 1, Math.floor(x + squareSize / 2));
          const py = Math.min(h - 1, Math.floor(y + squareSize / 2));
          const alpha = imageData[(py * w + px) * 4 + 3] ?? 0;

          const inText = alpha > 40;
          const flicker = Math.random();
          const opacity = inText
            ? 0.22 + flicker * 0.38
            : 0.03 + flicker * 0.05;

          ctx.fillStyle = `rgba(${baseRgb}, ${opacity.toFixed(3)})`;
          ctx.fillRect(x, y, squareSize, squareSize);
        }
      }
    };

    let lastTime = 0;
    const loop = (time: number) => {
      if (time - lastTime > 160) {
        draw();
        lastTime = time;
      }
      animId = window.requestAnimationFrame(loop);
    };
    animId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [resolvedTheme]);

  return (
    <div className="relative mt-6 h-32 w-full overflow-hidden sm:h-40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b from-background to-transparent"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="h-full w-full"
      />
    </div>
  );
}

export function Footer() {
  return (
    <footer className="pt-14">
      <div className="grid grid-cols-1 gap-10 px-6 pb-10 sm:px-10 md:grid-cols-12">
        {/* Brand column + 3 monochrome security/privacy badges */}
        <div className="md:col-span-5">
          <BrandLogo />
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-muted-foreground">
            A minimalist client collaboration and project workspace designed for
            independent freelancers to manage messages, tasks, and files in one
            place.
          </p>

          <div className="mt-5 flex items-center gap-2.5">
            {["RLS", "PRIVATE", "TLS 1.3"].map((badge) => (
              <span
                key={badge}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-[8.5px] font-semibold tracking-tight text-muted-foreground"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>

        {/* 3 Link columns */}
        <div className="grid grid-cols-3 gap-6 md:col-span-7">
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="text-xs font-semibold text-foreground">
                {heading}
              </h3>
              <ul className="mt-3 space-y-2.5">
                {links.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Animated FlickeringGrid tagline banner matching the reference */}
      <FlickeringFooterGrid />
    </footer>
  );
}
