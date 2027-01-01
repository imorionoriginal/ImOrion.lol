import type { ReactNode } from "react";

export function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="mb-3 mt-11 text-[19px] font-semibold leading-snug tracking-[-0.018em]">
      <a href={`#${id}`} className="hover:text-amber">
        {children}
      </a>
    </h2>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="mb-3.5 text-[15px] leading-[1.7] text-fg-2 last:mb-0">{children}</p>;
}

export function Props({ children }: { children: ReactNode }) {
  return <dl className="divide-y divide-line border-y border-line">{children}</dl>;
}

export function Prop({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[118px_minmax(0,1fr)] gap-4 py-2.5 text-[14px] leading-6 sm:grid-cols-[160px_minmax(0,1fr)]">
      <dt className="text-fg-3">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
