// The stars of Orion at their real places in the sky. Distances follow the order of the real ones,
// scaled down, so the figure falls apart when the camera leaves Earth, just like it would.

export type Vec3 = [number, number, number];

type StarEntry = {
  /** Right ascension in hours. */
  ra: number;
  /** Declination in degrees. */
  dec: number;
  /** Distance in hundreds of light years, rounded. */
  depth: number;
  /** Apparent magnitude: smaller is brighter. */
  mag: number;
  color: Vec3;
};

const BLUE: Vec3 = [0.74, 0.84, 1];
const WHITE: Vec3 = [0.96, 0.97, 1];
const AMBER: Vec3 = [1, 0.7, 0.45];

const ENTRIES = {
  betelgeuse: { ra: 5.9195, dec: 7.41, depth: 5.5, mag: 0.4, color: AMBER },
  rigel: { ra: 5.2423, dec: -8.2, depth: 8.6, mag: 0.1, color: BLUE },
  bellatrix: { ra: 5.4189, dec: 6.35, depth: 2.9, mag: 1.6, color: WHITE },
  saiph: { ra: 5.7959, dec: -9.67, depth: 6.5, mag: 2, color: WHITE },
  alnitak: { ra: 5.6793, dec: -1.94, depth: 12.6, mag: 1.7, color: BLUE },
  alnilam: { ra: 5.6036, dec: -1.2, depth: 13.4, mag: 1.6, color: BLUE },
  mintaka: { ra: 5.5334, dec: -0.3, depth: 12, mag: 1.9, color: BLUE },
  meissa: { ra: 5.5856, dec: 9.93, depth: 11, mag: 3.3, color: WHITE },
  hatysa: { ra: 5.5906, dec: -5.91, depth: 15, mag: 2.8, color: BLUE },
  // The shield on the right.
  tabit: { ra: 4.8307, dec: 6.96, depth: 2.6, mag: 3.2, color: WHITE },
  pi4: { ra: 4.8534, dec: 5.6, depth: 10, mag: 3.7, color: BLUE },
  pi5: { ra: 4.9042, dec: 2.44, depth: 12, mag: 3.7, color: BLUE },
  pi2: { ra: 4.8435, dec: 8.9, depth: 3.2, mag: 4.3, color: WHITE },
  // The raised arm and club on the left.
  mu: { ra: 6.0397, dec: 9.65, depth: 3.5, mag: 4.1, color: WHITE },
  xi: { ra: 6.199, dec: 14.21, depth: 6, mag: 4.4, color: BLUE },
  nu: { ra: 6.1262, dec: 14.77, depth: 5.2, mag: 4.4, color: BLUE },
} satisfies Record<string, StarEntry>;

export type StarName = keyof typeof ENTRIES;

const RA0 = 5.57;
const DEC0 = -0.4;
const RAD = Math.PI / 180;

function place({ ra, dec, depth }: { ra: number; dec: number; depth: number }): Vec3 {
  const a = (ra - RA0) * 15 * RAD;
  const d = dec * RAD;
  const d0 = DEC0 * RAD;
  const forward = Math.sin(d) * Math.sin(d0) + Math.cos(d) * Math.cos(d0) * Math.cos(a);
  return [
    -Math.cos(d) * Math.sin(a) * depth,
    (Math.sin(d) * Math.cos(d0) - Math.cos(d) * Math.sin(d0) * Math.cos(a)) * depth,
    -forward * depth,
  ];
}

export const STARS = Object.fromEntries(
  Object.entries(ENTRIES).map(([name, star]) => [name, { ...star, pos: place(star) }]),
) as Record<StarName, StarEntry & { pos: Vec3 }>;

export const LINES: [StarName, StarName][] = [
  ["betelgeuse", "alnitak"],
  ["bellatrix", "mintaka"],
  ["alnitak", "alnilam"],
  ["alnilam", "mintaka"],
  ["alnitak", "saiph"],
  ["mintaka", "rigel"],
  ["saiph", "rigel"],
  ["betelgeuse", "bellatrix"],
  ["betelgeuse", "meissa"],
  ["meissa", "bellatrix"],
  ["betelgeuse", "mu"],
  ["mu", "xi"],
  ["mu", "nu"],
  ["bellatrix", "tabit"],
  ["pi2", "tabit"],
  ["tabit", "pi4"],
  ["pi4", "pi5"],
];

// Clouds of gas: place, size, colour, strength and which of the three baked textures to use.
export const CLOUDS: { pos: Vec3; size: number; color: Vec3; alpha: number; texture: number }[] = [
  // The Orion Nebula, in the sword below the belt.
  { pos: place({ ra: 5.585, dec: -5.2, depth: 13.4 }), size: 1.75, color: [1, 0.36, 0.5], alpha: 0.95, texture: 0 },
  { pos: place({ ra: 5.6, dec: -4.6, depth: 14.5 }), size: 3.4, color: [0.52, 0.24, 0.95], alpha: 0.6, texture: 1 },
  // Around the belt and Alnitak.
  { pos: place({ ra: 5.72, dec: -1.6, depth: 12.9 }), size: 2, color: [0.85, 0.3, 0.42], alpha: 0.34, texture: 2 },
  // Barnard's Loop, as two long clouds.
  { pos: place({ ra: 5.95, dec: -3.2, depth: 15 }), size: 4.6, color: [0.36, 0.2, 0.86], alpha: 0.5, texture: 2 },
  { pos: place({ ra: 5.22, dec: 0.5, depth: 16 }), size: 4.8, color: [0.2, 0.26, 0.85], alpha: 0.5, texture: 1 },
  // The head.
  { pos: place({ ra: 5.62, dec: 8.6, depth: 12 }), size: 3.2, color: [0.42, 0.26, 0.95], alpha: 0.5, texture: 0 },
  // Far away, for the flight.
  { pos: [-9, 4, -26], size: 13, color: [0.24, 0.2, 0.75], alpha: 0.4, texture: 2 },
  { pos: [10, -5, -30], size: 15, color: [0.5, 0.18, 0.5], alpha: 0.3, texture: 1 },
];
