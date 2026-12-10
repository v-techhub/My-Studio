"use client";

import * as React from "react";
import { useTheme } from "next-themes";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Raymarched 3D Sculpted Liquid-Glass Swirl on a pure white studio canvas.
// Produces the huge velvety sky-blue/cobalt diffusion + sleek glossy 3D glass
// fold crest seen in mystudio_login.mp4, with real-time 3D cursor orbit.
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

  // Smooth polynomial minimum for organic liquid-glass blending
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  // 3D Sculpted twisted liquid-glass ring + soft droplet fold
  float mapScene(vec3 p, float t) {
    // Slow organic 3D tumble
    p.xz *= rot(t * 0.22);
    p.xy *= rot(sin(t * 0.17) * 0.35 + 0.45);

    // Gentle helical twist along Y for the flowing glass ribbon silhouette
    vec3 q = p;
    q.xz *= rot(q.y * 0.9 + sin(t * 0.3) * 0.5);

    // Primary large sculpted glass torus
    vec2 t1 = vec2(length(q.xz) - 1.05, q.y * 1.15);
    float d1 = length(t1) - (0.34 + 0.08 * sin(atan(q.z, q.x) * 2.0 + t * 0.6));

    // Secondary sweeping asymmetric glass fold
    vec3 p2 = p - vec3(0.42 * cos(t * 0.28), 0.32 * sin(t * 0.24), 0.15);
    p2.yz *= rot(0.85 + t * 0.18);
    vec2 t2 = vec2(length(p2.xy) - 0.82, p2.z * 1.25);
    float d2 = length(t2) - 0.26;

    return smin(d1, d2, 0.55);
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
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    float t = u_time;

    // Smooth 3D camera orbit driven by cursor
    vec2 m = (u_mouse - 0.5) * 1.1;
    vec3 ro = vec3(m.x * 1.15, m.y * 0.9, 3.35);
    vec3 target = vec3(0.0, 0.0, 0.0);
    vec3 fw = normalize(target - ro);
    vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), fw));
    vec3 up = cross(fw, rt);
    vec3 rd = normalize(fw + (p.x * rt + p.y * up) * 0.92);

    // 1. Huge velvety out-of-focus studio sky-blue aura (feathered volumetric mist)
    vec2 swirlP = rot(t * 0.14 + m.x * 0.4) * p;
    float mist1 = exp(-dot(swirlP - vec2(0.18 * cos(t * 0.25), 0.14 * sin(t * 0.21)), swirlP - vec2(0.18 * cos(t * 0.25), 0.14 * sin(t * 0.21))) * 3.4);
    float mist2 = exp(-dot(swirlP + vec2(0.24 * sin(t * 0.19), -0.18 * cos(t * 0.23)), swirlP + vec2(0.24 * sin(t * 0.19), -0.18 * cos(t * 0.23))) * 4.2);
    // Diagonal feathered silk sweep toward top-right & bottom-left
    float sweep = exp(-pow(swirlP.y * 1.6 - sin(swirlP.x * 2.2 + t * 0.35) * 0.32, 2.0) * 3.8)
                * exp(-dot(p, p) * 1.35);

    // 2. Raymarch the 3D liquid-glass sculpture + soft volumetric proximity glow
    float dist = 0.0;
    float minD = 10.0;
    float glow = 0.0;
    bool hit = false;

    for (int i = 0; i < 42; i++) {
      vec3 pos = ro + rd * dist;
      float d = mapScene(pos, t);
      minD = min(minD, d);
      // Accumulate soft velvety out-of-focus blue halo around the 3D form
      glow += exp(-max(d, 0.0) * 3.6) * 0.036;
      if (d < 0.002) {
        hit = true;
        break;
      }
      if (dist > 6.5) break;
      dist += max(d * 0.85, 0.02);
    }

    // Studio palettes
    vec3 bgLight = vec3(1.0, 1.0, 1.0);
    vec3 softSky = vec3(0.75, 0.87, 1.0);
    vec3 midBlue = vec3(0.36, 0.62, 0.99);
    vec3 cobalt = vec3(0.14, 0.39, 0.94);
    vec3 deepIndigo = vec3(0.08, 0.20, 0.56);

    vec3 bgDark = vec3(0.035, 0.035, 0.043);

    // Base velvety blue diffusion on pure white
    float mistDensity = clamp(mist1 * 0.52 + mist2 * 0.44 + sweep * 0.5 + glow * 0.58, 0.0, 0.92);
    // Ensure outer corners fade cleanly to pure white
    float cornerFade = 1.0 - smoothstep(0.48, 1.05, length(p * vec2(0.82, 0.95)));
    mistDensity *= cornerFade;

    vec3 colLight = mix(bgLight, mix(softSky, midBlue, clamp(glow * 0.9 + sweep * 0.5, 0.0, 1.0)), mistDensity);
    vec3 colDark = mix(bgDark, mix(vec3(0.07, 0.14, 0.34), cobalt, clamp(glow * 0.95, 0.0, 1.0)), mistDensity * 0.85);

    // 3. Glossy refractive 3D glass surface shading when ray hits the sculpture
    if (hit) {
      vec3 pos = ro + rd * dist;
      vec3 n = calcNormal(pos, t);
      vec3 viewDir = -rd;

      // Fresnel rim & studio softbox key lights
      float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 2.8);
      vec3 lightDir1 = normalize(vec3(0.6, 0.8, 0.7));
      vec3 lightDir2 = normalize(vec3(-0.7, -0.3, 0.6));

      float diff1 = max(dot(n, lightDir1), 0.0);
      float spec1 = pow(max(dot(reflect(-lightDir1, n), viewDir), 0.0), 36.0);
      float spec2 = pow(max(dot(reflect(-lightDir2, n), viewDir), 0.0), 18.0);

      // Soft glass thickness / subsurface tint
      vec3 glassLight = mix(softSky, cobalt, clamp(0.35 + fresnel * 0.75, 0.0, 1.0));
      glassLight = mix(glassLight, deepIndigo, pow(fresnel, 2.0) * 0.45);
      // Bright studio softbox reflection (gives the crisp white liquid-glass crest)
      glassLight = mix(glassLight, vec3(0.99, 0.995, 1.0), clamp(diff1 * 0.55 + spec1 * 0.95 + spec2 * 0.35, 0.0, 0.96));

      // Blend softly with the diffused mist so edges feel dreamy & frosted
      float edgeSoftness = smoothstep(0.0, 0.32, max(dot(n, viewDir), 0.0));
      colLight = mix(colLight, glassLight, (0.35 + 0.52 * edgeSoftness) * cornerFade);

      vec3 glassDark = mix(vec3(0.08, 0.18, 0.46), vec3(0.30, 0.58, 1.0), clamp(0.3 + fresnel * 0.8, 0.0, 1.0));
      glassDark += vec3(0.75, 0.88, 1.0) * (spec1 * 0.85 + spec2 * 0.25);
      colDark = mix(colDark, glassDark, (0.38 + 0.5 * edgeSoftness) * cornerFade);
    }

    vec3 finalCol = mix(colLight, colDark, u_dark);
    gl_FragColor = vec4(finalCol, 1.0);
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

export function AuthBackdrop() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();
  const darkTargetRef = React.useRef(0);

  React.useEffect(() => {
    darkTargetRef.current = resolvedTheme === "dark" ? 1 : 0;
  }, [resolvedTheme]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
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

    const resize = () => {
      // Cap DPR at 1.5 for silky 60fps raymarching across 4K/Retina screens
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    resize();
    window.addEventListener("resize", resize);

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

      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.05;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.05;
      currentDark += (darkTargetRef.current - currentDark) * 0.08;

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
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full bg-white dark:bg-[#09090b]"
    />
  );
}
