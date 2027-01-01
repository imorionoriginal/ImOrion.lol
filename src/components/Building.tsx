import { BUILDING } from "@/content/site";

export default function Building() {
  return (
    <ul className="space-y-1 text-[15px]">
      {BUILDING.map((item) => (
        <li key={item.name}>
          <span className="font-medium">{item.name}</span>
          {item.note && <span className="text-fg-2">, {item.note}</span>}
        </li>
      ))}
    </ul>
  );
}
