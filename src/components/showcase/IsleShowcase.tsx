"use client";

import { useState } from "react";
import Image from "next/image";
import BlackHole, { type Glow } from "@/components/BlackHole";
import LoopVideo from "@/components/LoopVideo";
import { H2 } from "@/components/docs/ui";

type Theme = { id: string; name: string; light: string; glow: Glow };

// Isle's eight built-in themes, with the colours of their files.
const THEMES: Theme[] = [
  { id: "isle", name: "Isle", light: "#b9a0ff", glow: { deep: "#3517c9", mid: "#a24dff", hot: "#ffe6ff" } },
  { id: "kintsugi", name: "Kintsugi", light: "#eec170", glow: { deep: "#8a5a10", mid: "#f0b23c", hot: "#fff0d0" } },
  { id: "ember", name: "Ember", light: "#ff9273", glow: { deep: "#8f220c", mid: "#ff6a3c", hot: "#ffe2d8" } },
  { id: "tide", name: "Tide", light: "#7fcbea", glow: { deep: "#0f4f86", mid: "#4db8ee", hot: "#dcf4ff" } },
  { id: "moss", name: "Moss", light: "#9fd49f", glow: { deep: "#1c5a2a", mid: "#6fce7c", hot: "#e2f8df" } },
  { id: "rose", name: "Rose", light: "#f59bbd", glow: { deep: "#8c1b4f", mid: "#ff6ba3", hot: "#ffe3ee" } },
  { id: "mono", name: "Mono", light: "#d6d6d6", glow: { deep: "#4a4a4a", mid: "#b4b4b4", hot: "#ffffff" } },
  { id: "paper", name: "Paper", light: "#c9b6ff", glow: { deep: "#43308a", mid: "#8d6be0", hot: "#efe6ff" } },
];

const KEYS = [
  { keys: ["Super", "Enter"], does: "Terminal" },
  { keys: ["Super", "Tab"], does: "Search" },
  { keys: ["Super", "1 … 0"], does: "Workspaces" },
  { keys: ["Super", "Arrows"], does: "Move the focus" },
  { keys: ["Super", "Q"], does: "Close" },
  { keys: ["Super", "N"], does: "Quick panel" },
];

export default function IsleShowcase() {
  const [theme, setTheme] = useState(THEMES[0]);

  return (
    <>
      <div className="relative h-[220px] overflow-hidden rounded-[8px] bg-black sm:h-[320px]">
        <BlackHole glow={theme.glow} className="absolute inset-0 size-full" />
      </div>
      <div className="shelf mt-3" role="group" aria-label="Isle themes">
        {THEMES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === theme.id}
            aria-label={`${item.name} theme`}
            title={item.name}
            onClick={() => setTheme(item)}
            className="shelf-card"
          >
            <Image src={`/media/isle/theme-${item.id}.webp`} alt="" width={570} height={318} />
          </button>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-fg-3">
        Pick a theme:{" "}
        <span aria-live="polite" style={{ color: theme.light }}>
          {theme.name}
        </span>
      </p>

      <H2 id="tour">Tour</H2>
      <LoopVideo
        src="/videos/isle-tour.mp4"
        poster="/media/projects/isle-terminal.webp"
        label="A tour of Isle: terminals open side by side, search, the quick panel, a new theme and a new wallpaper"
        className="aspect-video w-full rounded-[8px] border border-line"
      />

      <H2 id="shortcuts">Shortcuts</H2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
        {KEYS.map((item) => (
          <div key={item.does} className="flex flex-col-reverse justify-end gap-1">
            <dt className="text-[13px] text-fg-2">{item.does}</dt>
            <dd className="flex gap-1">
              {item.keys.map((key) => (
                <kbd
                  key={key}
                  className="rounded-[4px] border border-white/20 bg-white/[0.07] px-1.5 font-sans text-[12px] leading-5"
                >
                  {key}
                </kbd>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
