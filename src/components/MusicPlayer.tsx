"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { TRACKS } from "@/content/tracks";
import { usePlayer } from "@/lib/player";

function clock(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

const controlClass =
  "flex size-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/10";

export default function MusicPlayer({ up = false }: { up?: boolean }) {
  const player = usePlayer();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const track = TRACKS[player.index];
  const progress = player.duration ? (player.time / player.duration) * 100 : 0;
  const VolumeIcon = player.volume === 0 ? VolumeX : player.volume < 0.5 ? Volume1 : Volume2;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} data-player className="relative transition-opacity duration-700" style={{ opacity: player.ready ? 1 : 0 }}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close the music player" : `Music player, ${track.title}`}
        aria-expanded={open}
        className="group flex h-9 w-full items-center gap-2.5"
      >
        <span
          className="record relative block size-7 shrink-0 overflow-hidden rounded-full ring-1 ring-white/25 transition-shadow group-hover:ring-2 group-hover:ring-amber"
          data-playing={player.playing}
        >
          <Image src={track.cover} alt="" fill sizes="28px" className="object-cover" />
        </span>
        <span className={up ? "truncate text-[13px] text-fg-2" : "hidden max-w-[130px] truncate text-[13px] text-fg-2 xl:block"}>{track.title}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: up ? 8 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: up ? 8 : -8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute z-50 w-[min(290px,calc(100vw-40px))] rounded-[10px] border border-white/15 bg-[#0b0a11] p-4 shadow-[0_20px_60px_rgb(0_0_0/0.7)] ${
              up ? "bottom-[44px] left-0" : "right-0 top-[44px]"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="relative size-11 shrink-0 overflow-hidden rounded-[6px]">
                <Image src={track.cover} alt="" fill sizes="44px" className="object-cover" />
              </span>
              <p className="min-w-0 text-[14px] font-semibold leading-snug">{track.title}</p>
            </div>

            <input
              type="range"
              className="slider mt-3"
              aria-label="Seek"
              min={0}
              max={player.duration || 0}
              step={0.1}
              value={player.time}
              onChange={(event) => player.seek(Number(event.target.value))}
              style={{ "--p": `${progress}%` } as React.CSSProperties}
            />
            <p className="flex justify-between text-[12px] tabular-nums text-fg-3">
              <span>{clock(player.time)}</span>
              <span>{clock(player.duration)}</span>
            </p>

            <div className="mt-1 flex items-center">
              <button type="button" onClick={player.prev} aria-label="Previous song" className={`${controlClass} -ml-2`}>
                <SkipBack size={15} strokeWidth={2} />
              </button>
              <button type="button" onClick={player.toggle} aria-label={player.playing ? "Pause" : "Play"} className={controlClass}>
                {player.playing ? (
                  <Pause size={17} fill="currentColor" strokeWidth={0} />
                ) : (
                  <Play size={17} fill="currentColor" strokeWidth={0} />
                )}
              </button>
              <button type="button" onClick={player.next} aria-label="Next song" className={controlClass}>
                <SkipForward size={15} strokeWidth={2} />
              </button>
              <VolumeIcon size={15} strokeWidth={2} className="ml-auto mr-2 shrink-0 text-fg-3" aria-hidden />
              <input
                type="range"
                className="slider max-w-[104px]"
                aria-label="Volume"
                min={0}
                max={1}
                step={0.01}
                value={player.volume}
                onChange={(event) => player.setVolume(Number(event.target.value))}
                style={{ "--p": `${player.volume * 100}%` } as React.CSSProperties}
              />
            </div>

            <ul className="mt-3 border-t border-line pt-2">
              {TRACKS.map((item, index) => {
                const current = index === player.index;
                return (
                  <li key={item.src}>
                    <button
                      type="button"
                      onClick={() => (current ? player.toggle() : player.select(index))}
                      aria-current={current ? "true" : undefined}
                      className={`-mx-2 block w-[calc(100%+16px)] truncate rounded-[6px] px-2 py-1.5 text-left text-[13px] transition-colors hover:bg-white/[0.07] ${
                        current ? "text-amber" : "text-fg-2"
                      }`}
                    >
                      {item.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
