// Firstlight's own landscape, ported line by line from the launcher (src/art in its repository).
// The sky, the sun, the mountains and Kuro are all drawn in code, one pixel at a time.

// Canvas pixels are 0xAABBGGRR on every machine that matters.
const color = (rgb: number) => (0xff000000 | ((rgb & 255) << 16) | (rgb & 0xff00) | (rgb >> 16)) >>> 0;

const RAMP = [
  0x07060b, 0x0e0a17, 0x180f2a, 0x251742, 0x382262, 0x50318b, 0x6e48b7, 0x926bdd, 0xb795f3, 0xd9c5fc, 0xf6f0ff,
].map(color);
const INK = color(0x0a090e);
const WHITE = color(0xf6f3fb);
const SOFT = color(0xa79fb8);
const VIOLET = color(0xa57cff);

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

const BODY = [
  ".........######......",
  "........########.....",
  ".......#########.....",
  "......##########.....",
  ".....############....",
  "....#############....",
  "...##############....",
  "...##############....",
  "..###############....",
  "..###############....",
  ".################....",
  ".################....",
  ".################....",
  ".################....",
  ".###############.....",
  ".###########.###.....",
  ".###########.###.....",
  ".###########.###.....",
  ".###########.###.....",
  ".############.###....",
  "##################...",
];

const HEAD_SIDE = [
  "..#......#...",
  "..##....##...",
  "..###..###...",
  ".#########...",
  ".##########..",
  ".##########..",
  ".###########.",
  ".############",
  ".###########.",
  "..#########..",
  "...#######...",
];

const HEAD_FRONT = [
  "#.........#..",
  "##.......##..",
  "###.....###..",
  "###########..",
  "###########..",
  "###########..",
  "###########..",
  "###########..",
  "###########..",
  ".#########...",
  "..#######....",
];

const HEART = ["#.#", "###", ".#."];

const GLYPHS: Record<string, string> = {
  a: "..... ..... .###. ....# .#### #...# .####",
  b: "#.... #.... ####. #...# #...# #...# ####.",
  c: ".... .... .### #... #... #... .###",
  d: "....# ....# .#### #...# #...# #...# .####",
  e: "..... ..... .###. #...# ##### #.... .###.",
  f: "..## .#.. #### .#.. .#.. .#.. .#..",
  g: "..... ..... .#### #...# #...# #...# .#### ....# .###.",
  h: "#.... #.... ####. #...# #...# #...# #...#",
  i: "# . # # # # #",
  j: ".# .. .# .# .# .# .# .# #.",
  k: "#... #... #..# #.#. ##.. #.#. #..#",
  l: "#. #. #. #. #. #. .#",
  m: "..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#",
  n: "..... ..... ####. #...# #...# #...# #...#",
  o: "..... ..... .###. #...# #...# #...# .###.",
  p: "..... ..... ####. #...# #...# #...# ####. #.... #....",
  q: "..... ..... .#### #...# #...# #...# .#### ....# ....#",
  r: ".... .... #.## ##.. #... #... #...",
  s: ".... .... .### #... .##. ...# ###.",
  t: ".#. .#. ### .#. .#. .#. .##",
  u: "..... ..... #...# #...# #...# #...# .####",
  v: "..... ..... #...# #...# #...# .#.#. ..#..",
  w: "..... ..... #...# #.#.# #.#.# #.#.# .#.#.",
  x: "..... ..... #...# .#.#. ..#.. .#.#. #...#",
  y: "..... ..... #...# #...# #...# #...# .#### ....# .###.",
  z: ".... .... #### ...# .##. #... ####",
  A: ".###. #...# #...# ##### #...# #...# #...#",
  B: "####. #...# #...# ####. #...# #...# ####.",
  C: ".###. #...# #.... #.... #.... #...# .###.",
  D: "####. #...# #...# #...# #...# #...# ####.",
  E: "##### #.... #.... ####. #.... #.... #####",
  F: "##### #.... #.... ####. #.... #.... #....",
  G: ".###. #...# #.... #.### #...# #...# .####",
  H: "#...# #...# #...# ##### #...# #...# #...#",
  I: "### .#. .#. .#. .#. .#. ###",
  J: "..### ...#. ...#. ...#. ...#. #..#. .##..",
  K: "#...# #..#. #.#.. ##... #.#.. #..#. #...#",
  L: "#... #... #... #... #... #... ####",
  M: "#...# ##.## #.#.# #.#.# #...# #...# #...#",
  N: "#...# ##..# #.#.# #..## #...# #...# #...#",
  O: ".###. #...# #...# #...# #...# #...# .###.",
  P: "####. #...# #...# ####. #.... #.... #....",
  Q: ".###. #...# #...# #...# #.#.# #..#. .##.#",
  R: "####. #...# #...# ####. #.#.. #..#. #...#",
  S: ".#### #.... #.... .###. ....# ....# ####.",
  T: "##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..",
  U: "#...# #...# #...# #...# #...# #...# .###.",
  V: "#...# #...# #...# #...# #...# .#.#. ..#..",
  W: "#...# #...# #...# #.#.# #.#.# ##.## #...#",
  X: "#...# #...# .#.#. ..#.. .#.#. #...# #...#",
  Y: "#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..",
  Z: "##### ....# ...#. ..#.. .#... #.... #####",
  "0": ".###. #...# #..## #.#.# ##..# #...# .###.",
  "1": ".#. ##. .#. .#. .#. .#. ###",
  "2": ".###. #...# ....# ..##. .#... #.... #####",
  "3": "####. ....# ....# .###. ....# ....# ####.",
  "4": "...#. ..##. .#.#. #..#. ##### ...#. ...#.",
  "5": "##### #.... ####. ....# ....# #...# .###.",
  "6": ".###. #.... #.... ####. #...# #...# .###.",
  "7": "##### ....# ...#. ..#.. ..#.. .#... .#...",
  "8": ".###. #...# #...# .###. #...# #...# .###.",
  "9": ".###. #...# #...# .#### ....# ....# .###.",
  ".": ". . . . . . #",
  ",": ".. .. .. .. .. .# .# #.",
  "%": "##..# ##..# ...#. ..#.. .#... #..## #..##",
  "+": "..... ..... ..#.. ..#.. ##### ..#.. ..#..",
};

/** Pixel runs of a word in the launcher's font, for drawing it as SVG. */
export function pixelWord(text: string) {
  const runs: { x: number; y: number }[] = [];
  let at = 0;
  for (const letter of text) {
    const art = GLYPHS[letter];
    if (!art) {
      at += 4;
      continue;
    }
    const rows = art.split(" ");
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] === "#") runs.push({ x: at + x, y });
    });
    at += rows[0].length + 1;
  }
  return { runs, width: at - 1 };
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const fract = (v: number) => v - Math.floor(v);

function smooth(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

function mix(a: number, b: number, t: number) {
  const k = clamp(t);
  let out = 0xff000000;
  for (let s = 0; s <= 16; s += 8) {
    const x = (a >>> s) & 255;
    out |= Math.min(255, Math.floor(x + (((b >>> s) & 255) - x) * k + 0.5)) << s;
  }
  return out >>> 0;
}

function hash(n: number) {
  let x = (Math.imul(n, 0x9e3779b9) ^ 0x5bd1e995) >>> 0;
  x = (x ^ (x >>> 15)) >>> 0;
  x = Math.imul(x, 0x85ebca6b) >>> 0;
  x = (x ^ (x >>> 13)) >>> 0;
  x = Math.imul(x, 0xc2b2ae35) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  return (x & 0xffff) / 65535;
}

function noise(x: number, seed: number) {
  const i = Math.floor(x);
  const a = hash(i + seed * 7919);
  return a + (hash(i + 1 + seed * 7919) - a) * (x - i);
}

const ridge = (x: number, seed: number) =>
  noise(x / 46, seed) * 0.62 + noise(x / 17, seed + 1) * 0.28 + noise(x / 5, seed + 2) * 0.1;

function dither(value: number, x: number, y: number) {
  const v = clamp(value, 0, RAMP.length - 1);
  return RAMP[Math.min(RAMP.length - 1, Math.floor(v + BAYER[(y & 3) * 4 + (x & 3)]))];
}

export type SceneState = {
  /** Seconds. */
  t: number;
  /** Sun height, -0.4 (deep night) to 1 (morning). */
  sun: number;
  sunX: number;
  horizon: number;
  ground: number;
  catX: number;
  /** Looks at you instead of the sunrise. */
  curious: boolean;
  /** Seconds since the last petting. */
  petted: number | null;
};

export class Landscape {
  readonly pixels: Uint32Array;
  private image: ImageData;

  constructor(readonly w: number, readonly h: number) {
    this.image = new ImageData(w, h);
    this.pixels = new Uint32Array(this.image.data.buffer);
  }

  paint(target: CanvasRenderingContext2D) {
    target.putImageData(this.image, 0, 0);
  }

  private set(x: number, y: number, c: number) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.pixels[y * this.w + x] = c;
  }

  private get(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.pixels[y * this.w + x] : 0;
  }

  private blend(x: number, y: number, c: number, a: number) {
    this.set(x, y, mix(this.get(x, y), c, a));
  }

  rect(x: number, y: number, w: number, h: number, c: number) {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.set(xx, yy, c);
  }

  /** Writes with the launcher's pixel font, every pixel `unit` wide. Returns the width. */
  text(x: number, y: number, unit: number, text: string, tone: "white" | "soft" | "violet", measure = false) {
    const c = tone === "white" ? WHITE : tone === "soft" ? SOFT : VIOLET;
    let at = 0;
    for (const letter of text) {
      const art = GLYPHS[letter];
      if (!art) {
        at += 4;
        continue;
      }
      const rows = art.split(" ");
      if (!measure) {
        rows.forEach((row, ry) => {
          for (let rx = 0; rx < row.length; rx++) {
            if (row[rx] === "#") this.rect(x + (at + rx) * unit, y + ry * unit, unit, unit, c);
          }
        });
      }
      at += rows[0].length + 1;
    }
    return (at - 1) * unit;
  }

  bar(part: number) {
    this.rect(0, this.h - 1, Math.round(this.w * part), 1, VIOLET);
  }

  static catBox(s: SceneState) {
    return { x: s.catX - 12, y: hill(s, s.catX + 8) - 32, w: 34, h: 34 };
  }

  render(s: SceneState) {
    const sun = this.sunAt(s);
    this.sky(s, sun);
    this.stars(s);
    this.disc(s, sun);
    this.clouds(s);
    this.birds(s);
    this.land(s, sun);
    this.foreground(s);
    this.cat(s, sun);
    this.motes(s);
  }

  private sunAt(s: SceneState) {
    const r = clamp(s.horizon * 0.21, 9, 17);
    return { r, x: s.sunX * this.w, y: s.horizon + r * 0.55 - s.sun * s.horizon * 0.78 };
  }

  private sky(s: SceneState, sun: { x: number; y: number }) {
    const day = smooth(-0.25, 0.75, s.sun);
    const low = smooth(-0.45, 0.05, s.sun);
    const reach = 20 + 34 * day;
    const power = 1.2 + 4.6 * low;
    const top = 0.15 + 1.5 * day;
    const bottom = 1.5 + 2.1 * low + 2.2 * day;
    for (let y = 0; y < Math.min(this.h, s.horizon + 30); y++) {
      const base = top + (bottom - top) * Math.pow(Math.min(1, y / s.horizon), 1.55);
      const dy = y - sun.y;
      for (let x = 0; x < this.w; x++) {
        const dx = (x - sun.x) * 0.72;
        const v = Math.max(0, base) + power * Math.exp(-Math.sqrt(dx * dx + dy * dy) / reach);
        this.pixels[y * this.w + x] = dither(Math.min(v, 8.4), x, y);
      }
    }
  }

  private stars(s: SceneState) {
    const seen = 1 - smooth(-0.1, 0.75, s.sun);
    if (seen <= 0.02) return;
    const count = Math.floor((this.w * s.horizon) / 210);
    for (let i = 0; i < count; i++) {
      const x = Math.floor(hash(i * 3 + 11) * this.w);
      const y = Math.floor(Math.pow(hash(i * 5 + 77), 1.4) * s.horizon * 0.86);
      const twinkle = Math.sin(s.t * (0.5 + hash(i) * 1.3) + hash(i + 900) * Math.PI * 2) * 0.5 + 0.5;
      const bright = seen * (0.25 + 0.75 * twinkle) * (0.35 + 0.65 * hash(i + 31));
      this.blend(x, y, WHITE, bright);
      if (hash(i + 4000) > 0.94) {
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) this.blend(x + ox, y + oy, RAMP[8], bright * 0.45);
      }
    }
    // A shooting star every now and then.
    const k = Math.floor(s.t / 11);
    const p = s.t - k * 11;
    if (p < 0.7 && seen > 0.3) {
      const sx = 20 + hash(k + 5) * this.w * 0.6;
      const sy = 6 + hash(k + 9) * s.horizon * 0.3;
      for (let i = 0; i < 12; i++) {
        const q = p * 70 - i;
        if (q > 0) this.blend(Math.floor(sx + q), Math.floor(sy + q * 0.45), WHITE, seen * (1 - i / 12) * (1 - p / 0.7));
      }
    }
  }

  private disc(s: SceneState, sun: { x: number; y: number; r: number }) {
    const ri = Math.ceil(sun.r) + 1;
    for (let y = -ri; y <= ri; y++) {
      for (let x = -ri; x <= ri; x++) {
        const px = Math.round(sun.x + x);
        const py = Math.round(sun.y + y);
        if (x * x + y * y > sun.r * sun.r + 1 || py > s.horizon + 26) continue;
        this.set(px, py, dither(10 - ((y + sun.r) / (2 * sun.r)) * 1.25, px, py));
      }
    }
  }

  private clouds(s: SceneState) {
    const lit = smooth(-0.3, 0.4, s.sun);
    for (let i = 0; i < 5; i++) {
      const span = this.w + 120;
      const x0 = Math.floor((hash(i + 41) * span + s.t * (0.5 + hash(i + 60) * 0.7)) % span) - 60;
      const y0 = Math.floor(s.horizon * (0.34 + 0.44 * hash(i + 17)));
      const length = 24 + Math.floor(hash(i + 23) * 34);
      for (let row = 0; row < 3; row++) {
        const inset = [7, 0, 5][row] + Math.floor(hash(i * 9 + row) * 5);
        for (let x = inset; x < length - inset; x++) {
          const px = x0 + x;
          const py = y0 + row;
          if (BAYER[(py & 3) * 4 + (px & 3)] < 0.72) this.blend(px, py, row === 2 ? RAMP[8] : RAMP[6], 0.12 + 0.34 * lit);
        }
      }
    }
  }

  private birds(s: SceneState) {
    if (s.sun < 0.05) return;
    const lead = ((s.t * 7) % (this.w + 160)) - 40;
    for (let i = 0; i < 4; i++) {
      const x = Math.floor(lead - i * 9 - hash(i) * 5);
      const y = Math.floor(s.horizon * 0.3) + Math.floor(hash(i + 3) * 9) + Math.trunc(Math.sin(s.t * 0.9 + i) * 1.5);
      const wing = Math.sin(s.t * 5 + i * 1.7) > 0 ? -1 : 1;
      this.set(x, y, RAMP[1]);
      for (const side of [-1, 1]) {
        this.set(x + side, y + Math.min(wing, 0), RAMP[1]);
        this.set(x + side * 2, y + wing, RAMP[1]);
      }
    }
  }

  private land(s: SceneState, sun: { x: number }) {
    const light = smooth(-0.35, 0.5, s.sun);
    // Seed, row offset, height, tone, haze.
    const layers = [
      [3, 0, 32, 3.7 + 1.7 * light, 1.6],
      [14, 9, 24, 2.5 + 0.7 * light, 1.9],
      [29, 18, 14, 1.1 + 0.3 * light, 1],
    ];
    layers.forEach(([seed, off, height, tone, haze], n) => {
      const shift = seed * 91;
      for (let x = 0; x < this.w; x++) {
        let top = s.horizon + off - ridge(x + shift, seed) * height + height * 0.28;
        if (n === 2) {
          // Pine line on the nearest ridge.
          const k = Math.floor((x + shift) / 5);
          const tall = 3 + hash(k + 700) * 6;
          top -= Math.max(0, tall - Math.abs(x + shift - k * 5 - 2) * tall * 0.52);
        }
        top = Math.round(top);
        const near = Math.exp(-Math.abs(x - sun.x) / 60);
        for (let y = top; y < Math.min(this.h, s.ground + 8); y++) {
          const inside = y - top;
          let v = tone + haze * light * Math.min(1, inside / (height * 0.95)) + near * light * (0.9 - n * 0.25);
          if (inside < 1 && n < 2) v += 1.1 * near * light;
          this.set(x, y, dither(Math.min(v, 7), x, y));
        }
      }
    });
  }

  private foreground(s: SceneState) {
    for (let x = 0; x < this.w; x++) {
      const top = hill(s, x);
      for (let y = top; y < this.h; y++) this.set(x, y, INK);
      const r = hash(x + 5000);
      if (r > 0.52) {
        const length = 1 + (Math.floor(r * 7) % 5);
        for (let i = 0; i < length; i++) {
          this.set(x + Math.round(Math.sin(s.t * 1.3 + x * 0.09) * i * 0.32), top - 1 - i, INK);
        }
      }
    }
  }

  private cat(s: SceneState, sun: { x: number; y: number }) {
    const gx = s.catX;
    const gy = hill(s, gx + 8);
    const mask = new Set<number>();
    const put = (x: number, y: number) => {
      this.set(x, y, INK);
      if (x >= 0 && x < this.w) mask.add(y * this.w + x);
    };
    const stamp = (art: string[], x: number, y: number) =>
      art.forEach((row, r) => {
        for (let k = 0; k < row.length; k++) if (row[k] === "#") put(x + k, y + r);
      });
    const breathe = fract(s.t * 0.55) < 0.5 ? 0 : 1;

    // Tail first, so the body covers its root.
    const sway = Math.sin(s.t * 1.7);
    const flick = Math.pow(Math.max(0, Math.sin(s.t * 0.37)), 6) * Math.sin(s.t * 11);
    for (let i = 0; i <= 56; i++) {
      const q = i / 56;
      const px = Math.round(gx + 1 - 12.5 * Math.max(0, Math.sin(q * 1.9)) - q + (sway * 3.4 + flick * 2.6) * q * q);
      const py = Math.round(gy - 1 - 20 * q * q - q);
      if (q <= 0.93) put(px, py);
      put(px + 1, py);
      put(px, py + 1);
      put(px + 1, py + 1);
    }

    const by = gy - BODY.length + 1;
    stamp(BODY.slice(0, 9), gx, by + breathe);
    stamp(BODY.slice(8), gx, by + 8);
    const head = s.curious ? HEAD_FRONT : HEAD_SIDE;
    const hx = gx + 6;
    const hy = by - head.length + 2 + breathe;
    stamp(head, hx, hy);
    this.rim(s, mask, sun);

    if (s.curious) {
      const happy = s.petted !== null && s.petted < 1.8;
      for (const ex of [hx + 2, hx + 7]) {
        if (happy) {
          this.rect(ex, hy + 5, 2, 1, WHITE);
          this.set(ex - 1, hy + 6, WHITE);
          this.set(ex + 2, hy + 6, WHITE);
        } else if (fract(s.t * 0.31) < 0.035) {
          this.rect(ex, hy + 6, 2, 1, RAMP[7]);
        } else {
          this.rect(ex, hy + 5, 2, 2, WHITE);
          this.set(ex + 1, hy + 6, RAMP[6]);
        }
      }
      this.set(hx + 5, hy + 7, RAMP[7]);
    }

    if (s.petted !== null) {
      for (let k = 0; k < 3; k++) {
        const q = s.petted - k * 0.22;
        if (q < 0 || q >= 1.5) continue;
        const x = hx + 4 + [0, -7, 7][k] + Math.trunc(Math.sin(q * 5 + k) * 1.6);
        const y = hy - 6 - Math.floor(q * 13);
        HEART.forEach((row, r) => {
          for (let i = 0; i < 3; i++) if (row[i] === "#") this.blend(x + i, y + r, RAMP[9], 1 - q / 1.5);
        });
      }
    }
  }

  /** Lights the edge of the silhouette where it faces the sun. */
  private rim(s: SceneState, mask: Set<number>, sun: { x: number; y: number }) {
    const strength = 0.35 + 0.65 * smooth(-0.3, 0.4, s.sun);
    for (const at of mask) {
      const x = at % this.w;
      const y = Math.floor(at / this.w);
      const dx = sun.x - x;
      const dy = sun.y - y;
      const length = Math.max(1, Math.hypot(dx, dy));
      let lit = 0;
      if (!mask.has(at + 1)) lit = Math.max(lit, dx / length);
      if (!mask.has(at - 1)) lit = Math.max(lit, -dx / length);
      if (!mask.has(at - this.w)) lit = Math.max(lit, -dy / length);
      if (lit > 0.3) this.set(x, y, mix(INK, RAMP[7], lit * strength * 0.8));
    }
  }

  private motes(s: SceneState) {
    const a = smooth(-0.2, 0.5, s.sun) * 0.6;
    for (let i = 0; i < 14; i++) {
      const life = fract(s.t * (0.05 + hash(i + 300) * 0.06) + hash(i + 200));
      const x = Math.floor(hash(i + 100) * this.w + life * 14);
      this.blend(x, Math.floor(s.ground - life * 46), RAMP[9], a * Math.sin(life * Math.PI));
    }
  }
}

function hill(s: SceneState, x: number) {
  const d = x - s.catX - 8;
  return s.ground - Math.round(7 * Math.exp(-(d * d) / 2600) + 2.4 * Math.sin(x * 0.021 + 1.3));
}
