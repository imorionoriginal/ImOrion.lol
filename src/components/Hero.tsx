"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";
import { SITE } from "@/content/site";
import { director } from "@/lib/sky/director";
import { STARS, type StarName } from "@/lib/sky/stars";

// The three stars of the belt are the first three featured projects, from the top one down.
const BELT_STARS: StarName[] = ["mintaka", "alnilam", "alnitak"];
const BELT = PROJECTS.filter((project) => project.featured)
  .slice(0, 3)
  .map((project, index) => ({ star: BELT_STARS[index], project }));

const NAMED: { star: StarName; label: string; dx: number; dy: number }[] = [
  { star: "betelgeuse", label: "Betelgeuse", dx: -94, dy: -10 },
  { star: "bellatrix", label: "Bellatrix", dx: 16, dy: -28 },
  { star: "saiph", label: "Saiph", dx: -58, dy: -8 },
  { star: "rigel", label: "Rigel", dx: 24, dy: 4 },
];

// Where each letter of the name flies in from.
const LETTERS = [
  ["30vw", "-62vh", "-50deg"],
  ["48vw", "-34vh", "40deg"],
  ["24vw", "-48vh", "-24deg"],
  ["40vw", "-70vh", "60deg"],
  ["20vw", "-30vh", "-40deg"],
  ["36vw", "-56vh", "30deg"],
  ["26vw", "-20vh", "50deg"],
];

/** The home page: one screen, no scrolling. */
export default function Hero() {
  const wires = useRef<(SVGPolylineElement | null)[]>([]);
  const belt = useRef<(HTMLAnchorElement | null)[]>([]);
  const names = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const spots = BELT.map(() => ({ x: 0, y: 0 }));
    const labels = [
      ...BELT.map((item, index) => ({
        point: STARS[item.star].pos,
        place: (at: { x: number; y: number }) => {
          spots[index] = at;
          if (index < BELT.length - 1) return;
          const narrow = window.innerWidth < 768;
          const column = spots[0].x + (narrow ? 30 : 76);
          const middle = (spots.length - 1) / 2;
          const center = spots.reduce((sum, spot) => sum + spot.y, 0) / spots.length;
          spots.forEach((spot, i) => {
            const y = center + (i - middle) * (narrow ? 46 : 52);
            const link = belt.current[i];
            const wire = wires.current[i];
            if (!link || !wire) return;
            link.style.visibility = "visible";
            link.style.transform = `translate(${column + 10}px, ${y}px) translateY(-50%)`;
            wire.setAttribute("points", `${spot.x + 9},${spot.y} ${column - (narrow ? 12 : 24)},${y} ${column + 4},${y}`);
          });
        },
      })),
      ...NAMED.map((item, index) => ({
        point: STARS[item.star].pos,
        place: (at: { x: number; y: number }) => {
          const label = names.current[index];
          if (!label) return;
          label.style.visibility = "visible";
          label.style.transform = `translate(${at.x + item.dx}px, ${at.y + item.dy}px)`;
        },
      })),
    ];
    labels.forEach((label) => director.labels.add(label));
    return () => labels.forEach((label) => director.labels.delete(label));
  }, []);

  return (
    <main className="relative h-svh min-h-[560px] overflow-hidden">
      <svg className="fade pointer-events-none absolute inset-0 size-full" style={{ animationDelay: "1.3s" }} aria-hidden>
        {BELT.map((item, index) => (
          <polyline
            key={item.star}
            ref={(element) => {
              wires.current[index] = element;
            }}
            fill="none"
            stroke="#cfd2ff"
            strokeOpacity="0.5"
          />
        ))}
      </svg>

      <div className="fade" style={{ animationDelay: "1.1s" }} aria-hidden>
        {NAMED.map((item, index) => (
          <span
            key={item.star}
            ref={(element) => {
              names.current[index] = element;
            }}
            className="star-label invisible hidden text-[12px] text-fg-3 md:block"
          >
            {item.label}
          </span>
        ))}
      </div>

      <nav className="fade" style={{ animationDelay: "1.3s" }} aria-label="Featured projects">
        {BELT.map((item, index) => (
          <Link
            key={item.star}
            href={`/projects/${item.project.slug}`}
            ref={(element) => {
              belt.current[index] = element;
            }}
            className="star-label group invisible py-0.5 leading-snug"
          >
            <span className="block text-[15px] font-semibold transition-colors group-hover:text-amber">
              {item.project.title}
            </span>
            <span className="block text-[12.5px] text-fg-2">{item.project.type}</span>
          </Link>
        ))}
      </nav>

      <div className="absolute inset-x-0 bottom-0 px-5 pb-8 sm:px-8 sm:pb-10">
        <h1 className="display text-[clamp(44px,6vw,88px)] leading-none" aria-label={SITE.name}>
          {SITE.name.split("").map((letter, index) => (
            <span
              key={index}
              aria-hidden
              className="letter"
              style={
                {
                  "--x": LETTERS[index % LETTERS.length][0],
                  "--y": LETTERS[index % LETTERS.length][1],
                  "--r": LETTERS[index % LETTERS.length][2],
                  "--wait": `${0.1 + index * 0.06}s`,
                } as React.CSSProperties
              }
            >
              {letter}
            </span>
          ))}
        </h1>
        <div className="fade" style={{ animationDelay: "0.9s" }}>
          <p className="mt-3 text-[16px] text-fg">{SITE.roles}</p>
          <p className="mt-1 text-[14px] text-fg-3">{SITE.joke}</p>
          <div className="mt-5 flex gap-2">
            <Link href="/projects" className="btn btn-solid">
              All projects
            </Link>
            <Link href="/bio" className="btn btn-line">
              Who is Orion?
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
