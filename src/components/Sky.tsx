"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { director } from "@/lib/sky/director";
import { startSky } from "@/lib/sky/engine";

// Lives in the root layout: changing the page moves the camera instead of starting over.
export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    director.path = pathname;
  }, [pathname]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return startSky(
      canvas,
      () => director.goal(),
      (project, pose) => {
        for (const label of director.labels) label.place(project(label.point), pose);
      },
    );
  }, []);

  return <canvas ref={ref} className="sky" aria-hidden />;
}
