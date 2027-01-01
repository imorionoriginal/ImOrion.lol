import PixelText from "@/components/PixelText";
import { H2, P } from "@/components/docs/ui";
import Sunrise from "@/components/showcase/Sunrise";

const NUMBERS = [
  { value: "2.1", unit: "MB", label: "in one file" },
  { value: "0.14", unit: "s", label: "to open the window" },
  { value: "0.1", unit: "s", label: "from click to Roblox" },
  { value: "8", unit: "MB", label: "while you play" },
];

const FLAGS = 280;
const ACCEPTED = 5;

export default function FirstlightShowcase() {
  return (
    <>
      <Sunrise />
      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        {NUMBERS.map((item) => (
          <div key={item.label} className="flex flex-col-reverse justify-end gap-1">
            <dt className="text-[13px] text-fg-2">{item.label}</dt>
            <dd className="flex items-end gap-1 text-[32px] leading-none">
              <PixelText text={item.value} />
              <PixelText text={item.unit} className="text-[14px] text-[#a57cff]" />
            </dd>
          </div>
        ))}
      </dl>
      <H2 id="flags">FastFlags</H2>
      <P>Out of 280 flags I tried, Roblox accepted 5.</P>
      <div
        className="grid grid-cols-[repeat(40,1fr)] gap-[3px]"
        role="img"
        aria-label={`${FLAGS} squares, ${ACCEPTED} of them lit`}
      >
        {Array.from({ length: FLAGS }, (_, index) => (
          <span key={index} className={`aspect-square ${index < ACCEPTED ? "bg-[#a57cff]" : "bg-[#211c2e]"}`} />
        ))}
      </div>
    </>
  );
}
