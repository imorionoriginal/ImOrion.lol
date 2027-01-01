// The sky behind the whole site: raw WebGL, no library. A few thousand points, the lines of the
// figure and eight clouds whose textures are baked once at the start.
import { CLOUDS, LINES, STARS, type Vec3 } from "./stars";

export type Pose = {
  pos: Vec3;
  /** Radians. Positive turns left. */
  yaw: number;
  pitch: number;
  /** Vertical field of view in degrees. */
  fov: number;
  /** Moves the picture on screen, in half screens. Positive is right and up. */
  shift: [number, number];
  /** 0 to 1. */
  light: number;
  lines: number;
  clouds: number;
};

export type Projected = { x: number; y: number; visible: boolean };
type Frame = (project: (point: Vec3) => Projected, pose: Pose, seconds: number) => void;

const POINT_VERTEX = `
attribute vec3 a_pos; attribute vec4 a_color; attribute vec3 a_look;
uniform vec3 u_eye; uniform vec4 u_turn; uniform vec4 u_lens; uniform vec2 u_shift;
uniform float u_time; uniform float u_dpr; uniform float u_light; uniform float u_still;
varying vec4 v_color; varying float v_cross;
vec3 view(vec3 p) {
  p -= u_eye;
  p = vec3(u_turn.x * p.x - u_turn.y * p.z, p.y, u_turn.y * p.x + u_turn.x * p.z);
  return vec3(p.x, u_turn.z * p.y + u_turn.w * p.z, -u_turn.w * p.y + u_turn.z * p.z);
}
void main() {
  vec3 p = view(a_pos);
  float depth = -p.z;
  gl_Position = vec4(p.x * u_lens.x + u_shift.x * depth, p.y * u_lens.y + u_shift.y * depth, depth * 0.98, depth);
  float near = length(a_pos) / max(length(p), 0.3);
  float twinkle = 1.0 - a_look.z * (0.5 + 0.5 * sin(u_time * (0.6 + a_look.y * 1.7) + a_look.y * 40.0)) * u_still;
  gl_PointSize = a_look.x * u_dpr * clamp(pow(near, 0.6), 0.5, 3.2);
  v_cross = step(20.0, a_look.x);
  v_color = vec4(a_color.rgb, a_color.a * twinkle * u_light * smoothstep(0.1, 0.9, depth));
}`;

const POINT_FRAGMENT = `
precision mediump float;
varying vec4 v_color; varying float v_cross;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float d = length(q);
  float dust = smoothstep(1.0, 0.1, d);
  float core = exp(-d * d * 210.0) * 1.6 + exp(-d * 13.0) * 0.8;
  float halo = exp(-d * 4.6) * 0.2;
  vec2 a = abs(q);
  float ray = exp(-a.x * 60.0 - a.y * 5.0) + exp(-a.y * 60.0 - a.x * 5.0);
  float bright = (core + halo + ray * 0.85) * smoothstep(1.0, 0.55, d);
  float v = mix(dust, bright, v_cross);
  vec3 c = mix(v_color.rgb, vec3(1.0), clamp(core * v_cross, 0.0, 1.0) * 0.85);
  gl_FragColor = vec4(c * v * v_color.a, 0.0);
}`;

const LINE_VERTEX = `
attribute vec3 a_pos; attribute float a_along;
uniform vec3 u_eye; uniform vec4 u_turn; uniform vec4 u_lens; uniform vec2 u_shift;
varying float v_along;
void main() {
  vec3 p = a_pos - u_eye;
  p = vec3(u_turn.x * p.x - u_turn.y * p.z, p.y, u_turn.y * p.x + u_turn.x * p.z);
  p = vec3(p.x, u_turn.z * p.y + u_turn.w * p.z, -u_turn.w * p.y + u_turn.z * p.z);
  float depth = -p.z;
  v_along = a_along;
  gl_Position = vec4(p.x * u_lens.x + u_shift.x * depth, p.y * u_lens.y + u_shift.y * depth, depth * 0.98, depth);
}`;

const LINE_FRAGMENT = `
precision mediump float;
varying float v_along; uniform float u_alpha; uniform float u_drawn;
void main() {
  float ends = smoothstep(0.0, 0.1, v_along) * smoothstep(1.0, 0.9, v_along);
  gl_FragColor = vec4(vec3(0.72, 0.74, 0.95) * u_alpha * ends * step(v_along, u_drawn), 0.0);
}`;

const CLOUD_VERTEX = `
attribute vec2 a_corner;
uniform vec3 u_center; uniform vec2 u_size; uniform vec4 u_lens; uniform vec2 u_shift;
varying vec2 v_uv;
void main() {
  v_uv = a_corner * 0.5 + 0.5;
  vec2 p = u_center.xy + vec2(a_corner.x * u_size.y - a_corner.y * u_size.x, a_corner.x * u_size.x + a_corner.y * u_size.y);
  float depth = -u_center.z;
  gl_Position = vec4(p.x * u_lens.x + u_shift.x * depth, p.y * u_lens.y + u_shift.y * depth, depth * 0.98, depth);
}`;

const CLOUD_FRAGMENT = `
precision mediump float;
varying vec2 v_uv; uniform sampler2D u_map; uniform vec3 u_color; uniform float u_alpha;
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec4 t = texture2D(u_map, v_uv);
  vec3 c = u_color * t.r + mix(u_color, vec3(1.0, 0.86, 0.92), 0.6) * t.g * 0.7;
  c *= u_alpha;
  c += (grain(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.004, t.r);
  gl_FragColor = vec4(c, 0.0);
}`;

const BAKE_VERTEX = `
attribute vec2 a_corner; varying vec2 v_uv;
void main() { v_uv = a_corner; gl_Position = vec4(a_corner, 0.0, 1.0); }`;

const BAKE_FRAGMENT = `
precision highp float;
varying vec2 v_uv; uniform float u_seed;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 6; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
  return v;
}
void main() {
  vec2 p = v_uv * 2.1 + u_seed * 17.3;
  vec2 q = vec2(fbm(p), fbm(p + 5.2));
  vec2 r = vec2(fbm(p + 3.4 * q + 1.7), fbm(p + 3.4 * q + 9.2));
  float f = fbm(p + 2.9 * r);
  float ridge = 1.0 - abs(2.0 * fbm(p * 1.4 + 2.0 * r) - 1.0);
  float edge = length(v_uv + (q - 0.5) * 0.7);
  float fall = smoothstep(0.95, 0.05, edge) * smoothstep(1.0, 0.8, max(abs(v_uv.x), abs(v_uv.y)));
  float gas = pow(clamp(f * 1.5 - 0.28, 0.0, 1.0), 1.6) * fall;
  float lanes = smoothstep(0.35, 0.62, fbm(p * 1.9 - r * 2.0));
  gas *= mix(0.3, 1.0, lanes);
  float wisps = pow(ridge, 7.0) * fall * fall * gas * 1.9;
  gl_FragColor = vec4(gas, wisps, 0.0, 1.0);
}`;

function random(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function starData() {
  const rows: number[] = [];
  for (const star of Object.values(STARS)) {
    const size = 210 * Math.pow(10, -0.17 * star.mag);
    rows.push(...star.pos, ...star.color, 1, Math.max(size, 34), star.ra % 1, 0.12);
  }
  const next = random(1453);
  // Dust all along the way, so the flight has something to pass.
  for (let i = 0; i < 2600; i++) {
    const depth = 1.5 + Math.pow(next(), 0.75) * 44;
    const wide = depth * 1.05 + 1.5;
    const warm = next();
    rows.push((next() * 2 - 1) * wide, (next() * 2 - 1) * wide * 0.8, -depth);
    if (warm > 0.9) rows.push(1, 0.78, 0.6);
    else if (warm > 0.55) rows.push(0.72, 0.8, 1);
    else rows.push(0.95, 0.95, 1);
    const bright = Math.pow(next(), 5);
    rows.push(0.2 + bright * 0.75, 1.5 + bright * 2.6, next(), next() > 0.7 ? 0.7 : 0.15);
  }
  return new Float32Array(rows);
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function mixPose(a: Pose, b: Pose, t: number): Pose {
  return {
    pos: [lerp(a.pos[0], b.pos[0], t), lerp(a.pos[1], b.pos[1], t), lerp(a.pos[2], b.pos[2], t)],
    yaw: lerp(a.yaw, b.yaw, t),
    pitch: lerp(a.pitch, b.pitch, t),
    fov: lerp(a.fov, b.fov, t),
    shift: [lerp(a.shift[0], b.shift[0], t), lerp(a.shift[1], b.shift[1], t)],
    light: lerp(a.light, b.light, t),
    lines: lerp(a.lines, b.lines, t),
    clouds: lerp(a.clouds, b.clouds, t),
  };
}

export function startSky(canvas: HTMLCanvasElement, goal: () => Pose, onFrame: Frame) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: true, powerPreference: "high-performance" });
  if (!gl) return () => {};

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const buffers: WebGLBuffer[] = [];

  const program = (vertex: string, fragment: string) => {
    const made = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    const uniforms = new Map<string, WebGLUniformLocation | null>();
    return {
      id: made,
      u: (name: string) => {
        if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(made, name));
        return uniforms.get(name) ?? null;
      },
    };
  };
  const buffer = (data: Float32Array) => {
    const made = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, made);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    buffers.push(made);
    return made;
  };
  const attributes = (
    target: ReturnType<typeof program>,
    source: WebGLBuffer,
    layout: [string, number][],
  ) => {
    for (let i = 0; i < 3; i++) gl.disableVertexAttribArray(i);
    gl.bindBuffer(gl.ARRAY_BUFFER, source);
    const stride = layout.reduce((sum, [, size]) => sum + size, 0) * 4;
    let offset = 0;
    for (const [name, size] of layout) {
      const place = gl.getAttribLocation(target.id, name);
      if (place >= 0) {
        gl.enableVertexAttribArray(place);
        gl.vertexAttribPointer(place, size, gl.FLOAT, false, stride, offset);
      }
      offset += size * 4;
    }
  };

  const points = program(POINT_VERTEX, POINT_FRAGMENT);
  const lines = program(LINE_VERTEX, LINE_FRAGMENT);
  const clouds = program(CLOUD_VERTEX, CLOUD_FRAGMENT);
  const bake = program(BAKE_VERTEX, BAKE_FRAGMENT);

  const stars = starData();
  const starBuffer = buffer(stars);
  const lineBuffer = buffer(
    new Float32Array(LINES.flatMap(([a, b]) => [...STARS[a].pos, 0, ...STARS[b].pos, 1])),
  );
  const quad = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

  const SIZE = 512;
  const textures = [0.31, 1.7, 2.9].map((seed) => {
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SIZE, SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const frame = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, SIZE, SIZE);
    gl.useProgram(bake.id);
    gl.uniform1f(bake.u("u_seed"), seed);
    attributes(bake, quad, [["a_corner", 2]]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(frame);
    return texture;
  });

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0.016, 0.016, 0.027, 1);

  let width = 1;
  let height = 1;
  let dpr = 1;
  const resize = () => {
    width = window.innerWidth || 1;
    height = canvas.clientHeight || window.innerHeight || 1;
    dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 2 : 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  let mouseX = 0;
  let mouseY = 0;
  let lookX = 0;
  let lookY = 0;
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    mouseX = (event.clientX / width) * 2 - 1;
    mouseY = (event.clientY / height) * 2 - 1;
  };
  if (!still) window.addEventListener("pointermove", onPointer, { passive: true });

  let pose = goal();
  let handle = 0;
  let last = performance.now();
  const begin = last;

  const draw = (now: number) => {
    handle = requestAnimationFrame(draw);
    const delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    const seconds = (now - begin) / 1000;

    pose = mixPose(pose, goal(), still ? 1 : 1 - Math.exp(-delta * 4.2));
    lookX += (mouseX - lookX) * (1 - Math.exp(-delta * 3));
    lookY += (mouseY - lookY) * (1 - Math.exp(-delta * 3));

    const yaw = pose.yaw - lookX * 0.014;
    const pitch = pose.pitch - lookY * 0.01;
    const turn = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)] as const;
    const eye: Vec3 = [pose.pos[0] + lookX * 0.16, pose.pos[1] - lookY * 0.1, pose.pos[2]];
    const zoom = 1 / Math.tan((pose.fov * Math.PI) / 360);
    const aspect = width / height;

    const view = (point: Vec3): Vec3 => {
      const x = point[0] - eye[0];
      const y = point[1] - eye[1];
      const z = point[2] - eye[2];
      const x1 = turn[0] * x - turn[1] * z;
      const z1 = turn[1] * x + turn[0] * z;
      return [x1, turn[2] * y + turn[3] * z1, -turn[3] * y + turn[2] * z1];
    };
    onFrame(
      (point) => {
        const [x, y, z] = view(point);
        const depth = -z;
        return {
          x: (((x * zoom) / aspect / depth + pose.shift[0]) * 0.5 + 0.5) * width,
          y: (0.5 - ((y * zoom) / depth + pose.shift[1]) * 0.5) * height,
          visible: depth > 0.2,
        };
      },
      pose,
      seconds,
    );

    if (pose.light < 0.01) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    const camera = (target: ReturnType<typeof program>) => {
      gl.useProgram(target.id);
      gl.uniform3fv(target.u("u_eye"), eye);
      gl.uniform4f(target.u("u_turn"), ...turn);
      gl.uniform4f(target.u("u_lens"), zoom / aspect, zoom, 0, 0);
      gl.uniform2fv(target.u("u_shift"), pose.shift);
    };

    if (pose.clouds > 0.01) {
      camera(clouds);
      attributes(clouds, quad, [["a_corner", 2]]);
      gl.uniform1i(clouds.u("u_map"), 0);
      CLOUDS.forEach((cloud, index) => {
        const center = view(cloud.pos);
        const depth = -center[2];
        if (depth < 0.4) return;
        const angle = index * 1.3 + (still ? 0 : Math.sin(seconds * 0.03 + index) * 0.08);
        const fade = Math.min(1, Math.max(0, (depth - 0.4) / 3));
        gl.bindTexture(gl.TEXTURE_2D, textures[cloud.texture]);
        gl.uniform3fv(clouds.u("u_center"), center);
        gl.uniform2f(clouds.u("u_size"), Math.sin(angle) * cloud.size, Math.cos(angle) * cloud.size);
        gl.uniform3fv(clouds.u("u_color"), cloud.color);
        gl.uniform1f(clouds.u("u_alpha"), cloud.alpha * pose.clouds * pose.light * fade);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
    }

    if (pose.lines > 0.01) {
      camera(lines);
      attributes(lines, lineBuffer, [["a_pos", 3], ["a_along", 1]]);
      gl.uniform1f(lines.u("u_alpha"), pose.lines * pose.light);
      const drawn = still ? 1 : Math.min(1, Math.max(0, (seconds - 0.5) / 1.5));
      gl.uniform1f(lines.u("u_drawn"), 1 - Math.pow(1 - drawn, 3));
      gl.drawArrays(gl.LINES, 0, LINES.length * 2);
    }

    camera(points);
    attributes(points, starBuffer, [["a_pos", 3], ["a_color", 4], ["a_look", 3]]);
    gl.uniform1f(points.u("u_time"), seconds);
    gl.uniform1f(points.u("u_dpr"), dpr * Math.min(1, 0.55 + width / 2400));
    gl.uniform1f(points.u("u_light"), pose.light);
    gl.uniform1f(points.u("u_still"), still ? 0 : 1);
    gl.drawArrays(gl.POINTS, 0, stars.length / 10);
  };

  const onVisibility = () => {
    cancelAnimationFrame(handle);
    if (!document.hidden) {
      last = performance.now();
      handle = requestAnimationFrame(draw);
    }
  };
  document.addEventListener("visibilitychange", onVisibility);
  handle = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(handle);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pointermove", onPointer);
    observer.disconnect();
    buffers.forEach((item) => gl.deleteBuffer(item));
    textures.forEach((item) => gl.deleteTexture(item));
    for (const item of [points, lines, clouds, bake]) gl.deleteProgram(item.id);
  };
}
