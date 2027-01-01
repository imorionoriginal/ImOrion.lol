"use client";

import { useEffect, useState } from "react";

export type TocItem = { id: string; label: string };

export default function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const update = () => {
      const page = document.documentElement;
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= page.scrollHeight - 4) {
        setActive(items[items.length - 1].id);
        return;
      }
      let current = items[0].id;
      for (const item of items) {
        const element = document.getElementById(item.id);
        if (element && element.getBoundingClientRect().top <= 130) current = item.id;
      }
      setActive(current);
    };

    // Pages opened on a #section start scrolled, so check once before any scroll event.
    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, [items]);

  return (
    <nav aria-label="On this page" className="sticky top-12 hidden w-[160px] shrink-0 self-start text-[13px] xl:block">
      <p className="mb-2 font-medium">On this page</p>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? "location" : undefined}
              className={`block py-1 leading-snug transition-colors ${
                active === item.id ? "text-amber" : "text-fg-3 hover:text-fg"
              }`}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
