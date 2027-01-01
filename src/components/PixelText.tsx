import { pixelWord } from "@/lib/landscape";

/** Text in Firstlight's own pixel font, drawn as one SVG path. Height follows the font size. */
export default function PixelText({ text, className }: { text: string; className?: string }) {
  const { runs, width } = pixelWord(text);
  return (
    <svg
      viewBox={`0 0 ${width} 9`}
      className={className}
      style={{ height: "1em", width: `${width / 9}em` }}
      fill="currentColor"
      shapeRendering="crispEdges"
      role="img"
      aria-label={text}
    >
      <path d={runs.map((run) => `M${run.x} ${run.y}h1v1h-1z`).join("")} />
    </svg>
  );
}
