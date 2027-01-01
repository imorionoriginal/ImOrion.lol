"use client";

import { useRef } from "react";
import { usePlayer } from "@/lib/player";

export default function ProjectVideo({
  src,
  poster,
  title,
  portrait = false,
}: {
  src: string;
  poster?: string;
  title: string;
  portrait?: boolean;
}) {
  const { pause, resume } = usePlayer();
  const pausedMusic = useRef(false);

  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-panel">
      {/* Some files are big, so nothing downloads until someone presses play. */}
      <video
        src={src}
        poster={poster}
        title={title}
        controls
        playsInline
        preload="none"
        className={`block w-full ${portrait ? "aspect-[9/16]" : "aspect-video"}`}
        onPlay={() => {
          pausedMusic.current = pause();
        }}
        onPause={() => {
          if (pausedMusic.current) resume();
          pausedMusic.current = false;
        }}
      />
    </div>
  );
}
