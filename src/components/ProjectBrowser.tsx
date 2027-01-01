"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Clapperboard, Search as SearchIcon, X } from "lucide-react";
import { CATEGORIES, PROJECTS, type Project } from "@/content/projects";

const PER_PAGE = 20;

const SORTS = [
  { id: "featured", label: "Featured first" },
  { id: "newest", label: "Newest" },
  { id: "name", label: "A to Z" },
];

const fold = (text: string) => text.toLocaleLowerCase("en").replace(/['’]/g, "");

const sorted = (list: Project[], sort: string) => {
  if (sort === "name") return [...list].sort((a, b) => a.title.localeCompare(b.title, "en"));
  if (sort === "newest") return [...list].sort((a, b) => b.year.localeCompare(a.year, "en", { numeric: true }));
  return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
};

/** Which page numbers to show: the ends, the neighbours and gaps. */
function pageNumbers(page: number, pages: number) {
  const wanted = [1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages);
  const numbers = [...new Set(wanted)].sort((a, b) => a - b);
  return numbers.flatMap((n, i) => (i && n - numbers[i - 1] > 1 ? [0, n] : [n]));
}

export function ProjectRows({ projects }: { projects: Project[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {projects.map((project) => (
        <li key={project.slug}>
          <Link href={`/projects/${project.slug}`} className="group flex items-center gap-4 py-2.5">
            <span className="relative flex aspect-[8/5] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-[5px] bg-panel">
              {project.thumbnail ? (
                <Image src={project.thumbnail} alt="" fill sizes="84px" className="object-cover" />
              ) : (
                <Clapperboard size={16} className="text-fg-3" aria-hidden />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-medium transition-colors group-hover:text-amber">
                {project.title}
              </span>
              <span className="block truncate text-[13.5px] text-fg-2">{project.summary}</span>
            </span>
            <span className="hidden w-[120px] shrink-0 truncate text-[13px] text-fg-3 sm:block">{project.type}</span>
            <span className="shrink-0 text-[13px] tabular-nums text-fg-3">{project.year}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// The choices live in the address, so a filtered list can be shared and the back button works.
export default function ProjectBrowser() {
  const router = useRouter();
  const params = useSearchParams();
  const top = useRef<HTMLDivElement>(null);
  const category = CATEGORIES.find((item) => item.slug === params.get("category"));
  const sort = SORTS.find((item) => item.id === params.get("sort"))?.id ?? SORTS[0].id;
  const query = params.get("q") ?? "";
  const [typed, setTyped] = useState(query);

  const go = (change: Record<string, string>) => {
    const next = new URLSearchParams(params);
    if (!("page" in change)) next.delete("page");
    for (const [key, value] of Object.entries(change)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const text = next.toString();
    router.replace(text ? `/projects?${text}` : "/projects", { scroll: false });
  };

  useEffect(() => {
    if (typed === query) return;
    const timer = window.setTimeout(() => go({ q: typed.trim() }), 180);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only typing starts the timer
  }, [typed]);

  const words = fold(query).split(/\s+/).filter(Boolean);
  const matching = PROJECTS.filter((project) => {
    const text = fold(`${project.title} ${project.summary} ${project.type} ${project.category} ${project.role} ${project.year}`);
    return words.every((word) => text.includes(word));
  });
  const found = sorted(category ? matching.filter((project) => project.category === category.name) : matching, sort);
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(params.get("page")) || 1));
  const shown = found.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const turn = (to: number) => {
    go({ page: to > 1 ? String(to) : "" });
    top.current?.scrollIntoView({ block: "start" });
  };

  const tabs = [
    { slug: "", name: "All", count: matching.length },
    ...CATEGORIES.map((item) => ({
      slug: item.slug,
      name: item.name,
      count: matching.filter((project) => project.category === item.name).length,
    })),
  ];

  return (
    <div ref={top} className="scroll-mt-20">
      <div className="flex gap-2">
        <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-[6px] border border-line bg-white/[0.04] px-2.5 transition-colors focus-within:border-white/35">
          <SearchIcon size={14} className="shrink-0 text-fg-3" aria-hidden />
          <input
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            placeholder={`Search ${PROJECTS.length} projects`}
            aria-label="Search projects"
            className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-fg-3"
          />
          {typed && (
            <button type="button" onClick={() => setTyped("")} aria-label="Clear the search" className="text-fg-3 hover:text-fg">
              <X size={14} aria-hidden />
            </button>
          )}
        </label>
        <select
          value={sort}
          onChange={(event) => go({ sort: event.target.value === SORTS[0].id ? "" : event.target.value })}
          aria-label="Sort projects"
          className="h-9 shrink-0 rounded-[6px] border border-line bg-[#0d0d13] px-2 text-[14px] text-fg-2"
        >
          {SORTS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div role="group" aria-label="Category" className="mt-3 flex flex-wrap gap-x-5 text-[14px]">
        {tabs.map((tab) => {
          const active = tab.slug === (category?.slug ?? "");
          return (
            <button
              key={tab.slug}
              type="button"
              aria-pressed={active}
              onClick={() => go({ category: tab.slug })}
              className={`border-b-2 py-1.5 transition-colors ${
                active ? "border-amber text-fg" : "border-transparent text-fg-2 hover:text-fg"
              }`}
            >
              {tab.name} <span className="text-[12px] tabular-nums text-fg-3">{tab.count}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        {shown.length > 0 ? (
          <ProjectRows projects={shown} />
        ) : (
          <div className="border-y border-line py-10 text-center text-[14px] text-fg-2">
            {category && matching.length > 0 ? (
              <>
                Nothing in {category.name}.{" "}
                <button type="button" onClick={() => go({ category: "" })} className="link text-fg">
                  Show {matching.length} in all categories
                </button>
              </>
            ) : (
              "Nothing in this part of the sky. Try another word."
            )}
          </div>
        )}
      </div>

      {pages > 1 && (
        <nav aria-label="Pages of projects" className="mt-4 flex items-center justify-between gap-4 text-[13px] text-fg-3">
          <span className="tabular-nums">
            {(page - 1) * PER_PAGE + 1} to {Math.min(found.length, page * PER_PAGE)} of {found.length}
          </span>
          <span className="flex items-center gap-0.5">
            <button type="button" disabled={page === 1} onClick={() => turn(page - 1)} aria-label="Previous page" className="flex size-8 items-center justify-center rounded-[6px] hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30">
              <ChevronLeft size={16} aria-hidden />
            </button>
            {pageNumbers(page, pages).map((number, index) =>
              number ? (
                <button
                  key={number}
                  type="button"
                  onClick={() => turn(number)}
                  aria-current={number === page ? "page" : undefined}
                  className={`h-8 min-w-8 rounded-[6px] px-1.5 tabular-nums ${
                    number === page ? "bg-white/15 text-fg" : "hover:bg-white/10"
                  }`}
                >
                  {number}
                </button>
              ) : (
                <span key={`gap-${index}`} className="w-5 text-center">…</span>
              ),
            )}
            <button type="button" disabled={page === pages} onClick={() => turn(page + 1)} aria-label="Next page" className="flex size-8 items-center justify-center rounded-[6px] hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30">
              <ChevronRight size={16} aria-hidden />
            </button>
          </span>
        </nav>
      )}
    </div>
  );
}
