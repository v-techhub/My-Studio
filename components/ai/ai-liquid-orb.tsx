"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Raymarched 3D Sculpted Liquid-Glass Orb derived from ShipDesk's AuthBackdrop shader.
const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_dark;

  mat2 rot(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float mapScene(vec3 p, float t) {
    p.xz *= rot(t * 0.36);
    p.xy *= rot(sin(t * 0.24) * 0.4 + 0.45);

    vec3 q = p;
    q.xz *= rot(q.y * 0.95 + sin(t * 0.4) * 0.5);

    // Core sculpted liquid sphere + flowing glass ribbon
    float core = length(p) - 0.88;
    vec2 t1 = vec2(length(q.xz) - 0.86, q.y * 1.12);
    float d1 = length(t1) - (0.30 + 0.07 * sin(atan(q.z, q.x) * 2.0 + t * 0.7));

    vec3 p2 = p - vec3(0.32 * cos(t * 0.35), 0.26 * sin(t * 0.3), 0.14);
    p2.yz *= rot(0.85 + t * 0.24);
    vec2 t2 = vec2(length(p2.xy) - 0.68, p2.z * 1.2);
    float d2 = length(t2) - 0.22;

    return smin(smin(core, d1, 0.42), d2, 0.45);
  }

  vec3 calcNormal(vec3 p, float t) {
    vec2 e = vec2(0.0025, 0.0);
    return normalize(vec3(
      mapScene(p + e.xyy, t) - mapScene(p - e.xyy, t),
      mapScene(p + e.yxy, t) - mapScene(p - e.yxy, t),
      mapScene(p + e.yyx, t) - mapScene(p - e.yyx, t)
    ));
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    vec2 p = (uv - 0.5) * 2.0;

    float t = u_time;
    vec2 m = (u_mouse - 0.5) * 1.15;
    vec3 ro = vec3(m.x * 1.1, m.y * 0.9, 3.15);
    vec3 fw = normalize(-ro);
    vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), fw));
    vec3 up = cross(fw, rt);
    vec3 rd = normalize(fw + (p.x * rt + p.y * up) * 0.54);

    float dist = 0.0;
    float minDist = 10.0;
    bool hit = false;

    for (int i = 0; i < 48; i++) {
      vec3 pos = ro + rd * dist;
      float d = mapScene(pos, t);
      minDist = min(minDist, d);
      if (d < 0.002) {
        hit = true;
        break;
      }
      if (dist > 6.0) break;
      dist += max(d * 0.85, 0.015);
    }

    if (!hit) {
      // Pure transparent outside the 3D sculpture (no circular background or border)
      gl_FragColor = vec4(0.0);
      return;
    }

    // Iridescent studio liquid-glass palette (cobalt + violet + pearl)
    vec3 softSky = vec3(0.74, 0.86, 1.0);
    vec3 violet = vec3(0.62, 0.50, 0.98);
    vec3 cobalt = vec3(0.20, 0.46, 0.98);
    vec3 deepIndigo = vec3(0.10, 0.19, 0.48);

    vec3 pos = ro + rd * dist;
    vec3 n = calcNormal(pos, t);
    vec3 viewDir = -rd;

    float ndv = max(dot(n, viewDir), 0.0);
    float fresnel = pow(1.0 - ndv, 2.3);
    vec3 l1 = normalize(vec3(0.65, 0.85, 0.75));
    vec3 l2 = normalize(vec3(-0.75, -0.35, 0.6));

    float diff1 = max(dot(n, l1), 0.0);
    float spec1 = pow(max(dot(reflect(-l1, n), viewDir), 0.0), 42.0);
    float spec2 = pow(max(dot(reflect(-l2, n), viewDir), 0.0), 18.0);

    vec3 iridescence = mix(
      cobalt,
      violet,
      0.5 + 0.5 * sin(fresnel * 4.5 + t * 0.6 + n.y * 2.0)
    );

    vec3 glassL = mix(softSky, iridescence, clamp(0.35 + fresnel * 0.75, 0.0, 1.0));
    glassL = mix(glassL, vec3(1.0), clamp(diff1 * 0.52 + spec1 * 0.98 + spec2 * 0.38, 0.0, 0.96));

    vec3 glassD = mix(deepIndigo, iridescence, clamp(0.38 + fresnel * 0.82, 0.0, 1.0));
    glassD += vec3(0.84, 0.91, 1.0) * (spec1 * 0.95 + spec2 * 0.32);

    vec3 finalCol = mix(glassL, glassD, u_dark);

    // Smooth anti-aliased grazing edge alpha on the 3D liquid surface
    float edgeAlpha = smoothstep(0.0, 0.14, ndv);
    gl_FragColor = vec4(finalCol, edgeAlpha);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function AiLiquidOrb({
  size = 104,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();
  const darkTargetRef = React.useRef(1);

  React.useEffect(() => {
    darkTargetRef.current = resolvedTheme === "dark" ? 1 : 0;
  }, [resolvedTheme]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uDark = gl.getUniformLocation(program, "u_dark");

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.floor(size * dpr);
    canvas.width = px;
    canvas.height = px;
    gl.viewport(0, 0, px, px);

    const targetMouse = { x: 0.5, y: 0.5 };
    const currentMouse = { x: 0.5, y: 0.5 };
    let currentDark = darkTargetRef.current;

    const onPointerMove = (e: PointerEvent) => {
      targetMouse.x = e.clientX / Math.max(window.innerWidth, 1);
      targetMouse.y = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let frameId = 0;
    const startTime = performance.now();

    const render = (now: number) => {
      const elapsed = (now - startTime) * 0.001;

      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.06;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.06;
      currentDark += (darkTargetRef.current - currentDark) * 0.08;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, currentMouse.x, currentMouse.y);
      gl.uniform1f(uDark, currentDark);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frameId = window.requestAnimationFrame(render);
    };

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, [size]);

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ width: size, height: size }}
        className="relative bg-transparent [filter:drop-shadow(0_14px_26px_rgba(37,99,235,0.32))] dark:[filter:drop-shadow(0_14px_28px_rgba(99,102,241,0.42))]"
      />
    </div>
  );
}
