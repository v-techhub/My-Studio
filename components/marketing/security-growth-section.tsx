"use client";

import * as React from "react";
import createGlobe from "cobe";
import { useTheme } from "next-themes";
import { Lock } from "lucide-react";
import { BlurFade } from "@/components/ui/blur-fade";

function InteractiveGlobe() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let phi = 0.4;
    let width = canvas.offsetWidth || 380;

    const onResize = () => {
      if (canvasRef.current) {
        width = canvasRef.current.offsetWidth || 380;
      }
    };
    window.addEventListener("resize", onResize);

    const isDark = resolvedTheme === "dark";

    const globe = createGlobe(canvas, {
      devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      width: width * 2,
      height: width * 2,
      phi: 0,
      theta: 0.28,
      dark: isDark ? 1 : 0,
      diffuse: isDark ? 1.2 : 1.1,
      mapSamples: 14000,
      mapBrightness: isDark ? 5.5 : 4.5,
      baseColor: isDark ? [0.16, 0.16, 0.2] : [0.97, 0.97, 0.98],
      markerColor: [0.23, 0.51, 0.96],
      glowColor: isDark ? [0.12, 0.12, 0.16] : [0.95, 0.96, 0.99],
      markers: [
        { location: [37.7749, -122.4194], size: 0.06 },
        { location: [40.7128, -74.006], size: 0.06 },
        { location: [51.5074, -0.1278], size: 0.06 },
        { location: [48.8566, 2.3522], size: 0.05 },
        { location: [6.5244, 3.3792], size: 0.06 },
        { location: [35.6762, 139.6503], size: 0.05 },
      ],
    });

    let frameId = 0;
    const animate = () => {
      phi += 0.004;
      globe.update({ phi, width: width * 2, height: width * 2 });
      frameId = window.requestAnimationFrame(animate);
    };
    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      globe.destroy();
      window.removeEventListener("resize", onResize);
    };
  }, [resolvedTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive dotted globe"
      className="h-[340px] w-[340px] max-w-full cursor-grab opacity-95"
    />
  );
}

export function SecurityGrowthSection() {
  return (
    <section className="relative border-b border-border">
      {/* Hatched vertical side gutters matching the Magic UI reference */}
      <div className="flex">
        <div
          aria-hidden="true"
          className="hatch-pattern hidden w-7 shrink-0 border-r border-border sm:block md:w-9"
        />

        <div className="min-w-0 flex-1">
          {/* Header */}
          <BlurFade inView className="border-b border-border px-4 py-14 text-center sm:px-8">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              Built for Secure Growth
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground sm:text-base">
              Enterprise-grade privacy for every client workspace, designed to
              scale effortlessly from your first client to your full roster.
            </p>
          </BlurFade>

          {/* 2-Column Split */}
          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Left Card: Advanced Workspace Security (Dot-matrix + 3D Shield) */}
            <div className="flex flex-col justify-between border-b border-border p-8 sm:p-10 md:border-r md:border-b-0">
              <div className="relative mb-8 flex h-64 items-center justify-center overflow-hidden">
                {/* Radial dot matrix backdrop */}
                <div
                  aria-hidden="true"
                  className="dot-matrix absolute h-56 w-56 rounded-full"
                  style={{
                    maskImage:
                      "radial-gradient(circle, black 42%, transparent 72%)",
                    WebkitMaskImage:
                      "radial-gradient(circle, black 42%, transparent 72%)",
                  }}
                />

                {/* Minimalist 3D-styled white shield + padlock */}
                <div className="relative z-10 flex items-center justify-center">
                  <svg
                    width="148"
                    height="168"
                    viewBox="0 0 148 168"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="drop-shadow-[0_18px_28px_rgba(15,23,42,0.09)] dark:drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)]"
                    aria-hidden="true"
                  >
                    <path
                      d="M74 8L134 30V78C134 118.5 107.8 148.6 74 160C40.2 148.6 14 118.5 14 78V30L74 8Z"
                      className="fill-white stroke-zinc-200 dark:fill-zinc-900 dark:stroke-zinc-700"
                      strokeWidth="1.5"
                    />
                  </svg>
                  <div className="absolute flex h-12 w-12 items-center justify-center rounded-xl text-zinc-400 dark:text-zinc-500">
                    <Lock className="h-9 w-9 stroke-[1.6]" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  Private Project Security
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  Row-level security ensures clients only ever access projects
                  they belong to, with private buckets and expiring invite
                  tokens.
                </p>
              </div>
            </div>

            {/* Right Card: Interactive Dotted 3D Globe */}
            <div className="flex flex-col justify-between p-8 sm:p-10">
              <div className="relative mb-8 flex h-64 items-start justify-center overflow-hidden">
                <div className="mt-4">
                  <InteractiveGlobe />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background to-transparent"
                />
              </div>

              <div>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  Collaborate Worldwide
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  Work smoothly with clients across time zones using instant
                  realtime updates, clear timestamps, and zero-friction browser
                  access.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="hatch-pattern hidden w-7 shrink-0 border-l border-border sm:block md:w-9"
        />
      </div>
    </section>
  );
}
