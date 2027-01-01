"use client";

import { useEffect, useRef, useState } from "react";
import { Landscape, type SceneState } from "@/lib/landscape";

/** How long the sunrise takes, in seconds. */
const LOADING = 7;

/** Firstlight's launch window: the sun is the progress bar. The cat can be petted. */
export default function Sunrise() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const cat = useRef<HTMLButtonElement>(null);
  const petted = useRef<number | null>(null);
  const begin = useRef<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const view = canvas.current;
    const target = view?.getContext("2d");
    if (!view || !target) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let land: Landscape | null = null;
    let pixel = 3;
    const fit = () => {
      const width = view.clientWidth;
      pixel = width < 480 ? 2 : 3;
      const w = Math.ceil(width / pixel);
      const h = Math.ceil(view.clientHeight / pixel);
      // A page opened in a hidden window has no size yet. The observer calls again once it does.
      if (w < 1 || h < 1) return;
      if (land && land.w === w && land.h === h) return;
      land = new Landscape(w, h);
      view.width = w;
      view.height = h;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(view);

    let handle = 0;
    let seen = false;
    let last = 0;
    let done = false;

    const draw = (now: number) => {
      if (seen) handle = requestAnimationFrame(draw);
      if (!land || now - last < 42) return;
      last = now;
      begin.current ??= now;
      const seconds = (now - begin.current) / 1000;
      const part = still ? 1 : Math.min(1, Math.max(0, (seconds - 0.5) / LOADING));

      const { w, h } = land;
      const ground = h - 20;
      const scene: SceneState = {
        t: still ? 20 : 20 + seconds,
        sun: -0.4 + part * 1.2,
        sunX: 0.68,
        horizon: ground - 26,
        ground,
        catX: Math.round(w * 0.68) - 12,
        curious: part >= 1 || petted.current !== null,
        petted: petted.current === null ? null : (now - petted.current) / 1000,
      };
      if (scene.petted !== null && scene.petted > 3) petted.current = null;
      land.render(scene);

      const percent = Math.round(part * 100);
      const count = `${percent}%`;
      land.text(7, 7, 1, "firstlight", "white");
      land.text(7, h - 12, 1, part >= 1 ? "Ready" : percent > 78 ? "Unpacking" : "Downloading", "white");
      land.text(w - 7 - land.text(0, 0, 1, count, "violet", true), h - 12, 1, count, "violet");
      land.bar(part);
      land.paint(target);

      if (cat.current) {
        const spot = Landscape.catBox(scene);
        cat.current.style.transform = `translate(${spot.x * pixel}px, ${spot.y * pixel}px)`;
        cat.current.style.width = `${spot.w * pixel}px`;
        cat.current.style.height = `${spot.h * pixel}px`;
      }
      if (done !== part >= 1) {
        done = part >= 1;
        setReady(done);
      }
    };

    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(handle);
      seen = entry.isIntersecting;
      if (seen) handle = requestAnimationFrame(draw);
    });
    watch.observe(view);
    return () => {
      seen = false;
      cancelAnimationFrame(handle);
      observer.disconnect();
      watch.disconnect();
    };
  }, []);

  return (
    <figure>
      <div className="relative h-[250px] overflow-hidden rounded-[8px] sm:h-[324px]">
        <canvas ref={canvas} className="size-full [image-rendering:pixelated]" aria-hidden />
        <button
          ref={cat}
          type="button"
          aria-label="Pet Kuro the cat"
          onClick={() => {
            petted.current = performance.now();
          }}
          className="absolute left-0 top-0"
        />
      </div>
      <figcaption className="mt-2 flex justify-between gap-4 text-[13px] text-fg-3">
        <span>This is Kuro. He likes to be petted.</span>
        <button
          type="button"
          onClick={() => {
            begin.current = null;
          }}
          className={`shrink-0 text-fg-2 transition-opacity hover:text-fg ${ready ? "" : "invisible"}`}
        >
          Play again
        </button>
      </figcaption>
    </figure>
  );
}
