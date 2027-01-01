"use client";

import { useEffect, useRef } from "react";

export type Glow = { deep: string; mid: string; hot: string };

const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

// Follows light around a black hole: every pixel sends out a ray, the ray bends, and where it
// crosses the disk it picks up colour. That is why the far side of the disk appears above the hole.
const FRAGMENT = `
precision highp float;
uniform vec2 u_size; uniform float u_time; uniform vec3 u_deep; uniform vec3 u_mid; uniform vec3 u_hot; uniform vec2 u_look;
float hash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float streaks(float r, float a, float t) {
  float w = a + t;
  vec3 q = vec3(cos(w) * 1.5, sin(w) * 1.5, r * 3.4);
  float v = noise(q) * 0.5 + noise(q * vec3(1.9, 1.9, 2.6) + 7.0) * 0.32 + noise(q * vec3(3.4, 3.4, 6.5) + 19.0) * 0.26;
  return v;
}
void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_size) / u_size.y;
  float c = cos(-0.2), s = sin(-0.2);
  uv = mat2(c, -s, s, c) * uv;
  float tilt = 0.17 + u_look.y * 0.05;
  vec3 eye = vec3(0.0, sin(tilt), cos(tilt)) * 15.0;
  vec3 forward = normalize(-eye);
  vec3 right = vec3(1.0, 0.0, 0.0);
  vec3 up = cross(right, forward);
  vec3 dir = normalize(forward * 2.35 + right * uv.x + up * uv.y);
  vec3 p = eye, v = dir;
  vec3 h = cross(p, v); float h2 = dot(h, h);
  vec3 light = vec3(0.0); float cover = 0.0; float gone = 0.0; float closest = 100.0;
  for (int i = 0; i < 150; i++) {
    float r2 = dot(p, p); float r = sqrt(r2);
    closest = min(closest, r);
    if (r < 1.02) { gone = 1.0; break; }
    if (r > 16.5) break;
    float dt = clamp(r * 0.075, 0.035, 0.7);
    v += -1.5 * h2 * p / (r2 * r2 * r) * dt;
    vec3 next = p + v * dt;
    if (p.y * next.y < 0.0) {
      vec3 hit = mix(p, next, p.y / (p.y - next.y));
      float d = length(hit.xz);
      if (d > 2.3 && d < 8.2) {
        float a = atan(hit.z, hit.x);
        float band = smoothstep(2.3, 3.0, d) * smoothstep(8.2, 4.4, d);
        float n = streaks(d, a, u_time * 0.32);
        float fine = pow(clamp(n * 1.55 - 0.32, 0.0, 1.0), 1.7);
        // The side that turns towards us is brighter.
        float beam = pow(1.0 - 0.52 * hit.x / d, 2.1);
        float heat = pow(3.0 / d, 1.9);
        float e = fine * band * beam * (0.35 + 2.3 * heat);
        vec3 tone = mix(u_deep, u_mid, smoothstep(0.05, 0.6, e));
        tone = mix(tone, u_hot, smoothstep(0.95, 2.7, e));
        light += tone * e * 1.5 * (1.0 - cover);
        cover = clamp(cover + band * fine * 0.55, 0.0, 1.0);
      }
    }
    p = next;
  }
  // The thin ring of light that went around the hole.
  float ring = exp(-abs(closest - 1.56) * 34.0) * (1.0 - gone);
  light += mix(u_mid, u_hot, 0.6) * ring * 0.55;
  light = 1.0 - exp(-light * 1.25);
  float a = max(gone, max(light.r, max(light.g, light.b)));
  gl_FragColor = vec4(light, a);
}`;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export default function BlackHole({ glow, className }: { glow: Glow; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const wanted = useRef(glow);

  useEffect(() => {
    wanted.current = glow;
  }, [glow]);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!canvas || !gl) return;

    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(program, name);
    const at = { size: u("u_size"), time: u("u_time"), deep: u("u_deep"), mid: u("u_mid"), hot: u("u_hot"), look: u("u_look") };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = (["deep", "mid", "hot"] as const).map((key) => rgb(wanted.current[key]));
    let look = 0;
    let goal = 0;
    let handle = 0;
    let seen = false;
    const begin = performance.now();

    const draw = () => {
      (["deep", "mid", "hot"] as const).forEach((key, i) => {
        const target = rgb(wanted.current[key]);
        now[i] = now[i].map((value, k) => value + (target[k] - value) * (still ? 1 : 0.07));
        gl.uniform3fv(at[key], now[i]);
      });
      look += (goal - look) * 0.05;
      gl.uniform2f(at.size, canvas.width, canvas.height);
      gl.uniform1f(at.time, still ? 4 : (performance.now() - begin) / 1000);
      gl.uniform2f(at.look, 0, look);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (seen) handle = requestAnimationFrame(draw);
    };

    const fit = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.25, 1100 / canvas.clientWidth);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    });
    fit.observe(canvas);
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(handle);
      seen = entry.isIntersecting;
      if (seen) handle = requestAnimationFrame(draw);
    });
    watch.observe(canvas);
    const onPointer = (event: PointerEvent) => {
      goal = (event.clientY / window.innerHeight) * 2 - 1;
    };
    if (!still) window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      seen = false;
      cancelAnimationFrame(handle);
      fit.disconnect();
      watch.disconnect();
      window.removeEventListener("pointermove", onPointer);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}
