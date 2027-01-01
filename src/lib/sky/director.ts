// Decides where the camera is. Every page has its own view, and changing the page is a flight.
import type { Pose, Projected } from "./engine";
import type { Vec3 } from "./stars";

const isNarrow = () => window.innerWidth / window.innerHeight < 0.9;

/** From Earth: the one place where these stars look like a hunter. */
export function earth(): Pose {
  const narrow = isNarrow();
  return {
    pos: [0, 0, 0],
    yaw: 0,
    pitch: 0,
    fov: narrow ? 42 : 30,
    shift: narrow ? [-0.16, 0.2] : [0.3, 0.16],
    light: 1,
    lines: 0.5,
    clouds: 1,
  };
}

function routePose(path: string): Pose {
  if (path === "/") return earth();
  // Behind text the sky stays quiet. Every section looks at it from another place.
  const narrow = isNarrow();
  const calm = {
    light: narrow ? 0.12 : 0.2,
    lines: 0.3,
    clouds: narrow ? 2 : 1.7,
    fov: 50,
    pitch: 0,
    shift: (narrow ? [0.2, 0.45] : [0.5, 0.1]) as [number, number],
  };
  if (path.startsWith("/bio")) return { ...calm, pos: [-0.3, 0.4, -1.4], yaw: 0 };
  if (path.startsWith("/reviews")) return { ...calm, pos: [0.4, -0.3, -4.4], yaw: 0 };
  if (path === "/projects" || path === "/projects/") return { ...calm, pos: [0, -0.1, -8], yaw: 0.12 };
  if (path.startsWith("/projects")) return { ...calm, pos: [0.3, -0.5, -9.8], yaw: 0.34 };
  return { ...calm, pos: [0, 0, -14], yaw: 0.5 };
}

type Label = { point: Vec3; place: (at: Projected, pose: Pose) => void };

export const director = {
  path: "/",
  labels: new Set<Label>(),
  goal(): Pose {
    return routePose(this.path);
  },
};
