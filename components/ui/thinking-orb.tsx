"use client";

import * as React from "react";
import {
  MODE_FRAMES,
  paintFrame,
  resolvePreset,
  type OrbState,
} from "thinking-orbs/engine";

export interface ThinkingOrbProps
  extends Omit<React.CanvasHTMLAttributes<HTMLCanvasElement>, "children"> {
  state?: OrbState;
  size?: 20 | 64;
  speed?: number;
  dark?: boolean;
  paused?: boolean;
}

function inferOrbState(label: string): OrbState {
  if (/queued|waiting/i.test(label)) return "breathing";
  if (/validat|verif|checking/i.test(label)) return "solving";
  if (/saving|persist|updating|assigning|creat/i.test(label)) return "shaping";
  if (/upload|download|sending|submitting|syncing|delet|remov/i.test(label))
    return "connecting";
  if (/loading|reading|search|finding|refresh|fetch/i.test(label))
    return "searching";
  return "working";
}

/**
 * Official Libraries.dev (`thinking-orbs/engine`) canvas painter.
 * Automatically adapts contrast to the surface behind it, pauses when off-screen,
 * and respects prefers-reduced-motion.
 */
export function ThinkingOrb({
  state = "working",
  size = 20,
  speed = 1,
  dark,
  paused = false,
  style,
  ...props
}: ThinkingOrbProps) {
  const ref = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const preset = resolvePreset(state, size);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    let visible = true;
    let frame = 0;
    let surfaceDark = false;

    const resolveDark = (): boolean => {
      if (dark !== undefined) return dark;
      for (
        let element: HTMLElement | null = canvas;
        element;
        element = element.parentElement
      ) {
        const background = window.getComputedStyle(element).backgroundColor;
        const rgb = background.match(/[\d.]+/g)?.map(Number);
        if (rgb && rgb.length >= 3 && (rgb[3] === undefined || rgb[3] > 0.5)) {
          return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 < 128;
        }
      }
      return document.documentElement.classList.contains("dark");
    };

    const paint = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const time = media.matches
        ? 0.6
        : (performance.now() / 1000) * preset.speed * speed;
      paintFrame(
        ctx,
        MODE_FRAMES[preset.mode](size, time, preset.opts),
        surfaceDark
      );
    };

    const loop = () => {
      paint();
      frame = window.requestAnimationFrame(loop);
    };

    const sync = () => {
      window.cancelAnimationFrame(frame);
      surfaceDark = resolveDark();
      paint();
      if (!paused && !media.matches && visible && !document.hidden) {
        frame = window.requestAnimationFrame(loop);
      }
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            visible = entries[0]?.isIntersecting ?? true;
            sync();
          })
        : undefined;
    observer?.observe(canvas);

    const themeObserver = new MutationObserver(sync);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      themeObserver.disconnect();
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [state, size, speed, dark, paused]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={props["aria-label"] || "Loading"}
      {...props}
      style={{
        width: size,
        height: size,
        display: "inline-block",
        verticalAlign: "middle",
        flexShrink: 0,
        ...style,
      }}
    />
  );
}

export function LoadingState({
  children = "Loading…",
  state,
  size = 20,
  className,
}: {
  children?: React.ReactNode;
  state?: OrbState;
  size?: 20 | 64;
  className?: string;
}) {
  const resolvedState =
    state || inferOrbState(typeof children === "string" ? children : "");

  return (
    <span
      role="status"
      aria-live="polite"
      className={className}
      data-orb-state={resolvedState}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size === 20 ? 6 : 12,
        minHeight: size,
        minWidth: 0,
        verticalAlign: "middle",
        lineHeight: 1.4,
      }}
    >
      <ThinkingOrb state={resolvedState} size={size} aria-hidden="true" />
      <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{children}</span>
    </span>
  );
}
