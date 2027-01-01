"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Lock, Search as SearchIcon } from "lucide-react";
import AnkaraClock from "@/components/AnkaraClock";
import Logo from "@/components/Logo";
import MusicPlayer from "@/components/MusicPlayer";
import { CATEGORIES, PROJECTS } from "@/content/projects";
import { LINKS, NAV, SITE } from "@/content/site";
import { ADMIN_URL, useIsAdmin } from "@/lib/admin";
import { openSearch } from "@/lib/search";

// A category lists this many projects here. The rest is one click away on the projects page.
const SHORT = 8;

const stripSlash = (path: string) => (path.length > 1 ? path.replace(/\/$/, "") : path);

export default function Sidebar() {
  const pathname = stripSlash(usePathname());
  const admin = useIsAdmin();
  const [modifier, setModifier] = useState("Ctrl");
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const here = PROJECTS.find((project) => pathname === `/projects/${project.slug}`);

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the platform is only known on the client
      setModifier("⌘");
    }
  }, []);

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[256px] flex-col border-r border-line bg-[rgb(4_4_7/0.78)] backdrop-blur-xl lg:flex">
      <div className="px-4 pt-5">
        <Link href="/" className="flex items-center gap-2 px-2 text-[15px] font-semibold tracking-[-0.015em]">
          <Logo size={15} />
          {SITE.name}
        </Link>
        <button
          type="button"
          onClick={openSearch}
          className="mt-4 flex h-9 w-full items-center gap-2 rounded-[6px] border border-line bg-white/[0.04] px-2.5 text-[13px] text-fg-3 transition-colors hover:border-white/25 hover:text-fg-2"
        >
          <SearchIcon size={14} aria-hidden />
          Search
          <kbd className="ml-auto font-sans text-[12px]">{modifier} K</kbd>
        </button>
      </div>

      <nav aria-label="Pages" className="mt-4 min-h-0 flex-1 overflow-y-auto px-4 pb-4 text-[14px] [scrollbar-width:thin]">
        <ul>
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-8 items-center gap-2.5 rounded-[6px] px-2 transition-colors ${
                    active ? "bg-white/[0.09] text-fg" : "text-fg-2 hover:text-fg"
                  }`}
                >
                  <item.icon size={15} aria-hidden />
                  {item.label}
                  {item.href === "/projects" && (
                    <span className="ml-auto text-[12px] tabular-nums text-fg-3">{PROJECTS.length}</span>
                  )}
                </Link>
              </li>
            );
          })}
          {admin && (
            <li>
              <a
                href={ADMIN_URL}
                className="flex h-8 items-center gap-2.5 rounded-[6px] px-2 text-amber transition-colors hover:text-fg"
              >
                <Lock size={15} aria-hidden />
                Admin
              </a>
            </li>
          )}
        </ul>

        {CATEGORIES.map((category, index) => {
          const current = here?.category === category.name;
          const open = toggled[category.slug] ?? (here ? current : index < 3);
          // The open page is always listed, also when it is not among the first ones.
          const listed = category.projects.slice(0, SHORT);
          if (current && here && !listed.includes(here)) listed.push(here);
          const hidden = category.projects.length - listed.length;
          return (
            <div key={category.slug} className="mt-4">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setToggled((value) => ({ ...value, [category.slug]: !open }))}
                className="flex h-7 w-full items-center gap-1.5 px-2 text-[13px] font-medium"
              >
                {category.name}
                <span className="text-[12px] font-normal tabular-nums text-fg-3">{category.projects.length}</span>
                <ChevronRight
                  size={13}
                  className={`ml-auto text-fg-3 transition-transform ${open ? "rotate-90" : ""}`}
                  aria-hidden
                />
              </button>
              {open && (
                <ul>
                  {listed.map((project) => {
                    const active = project === here;
                    return (
                      <li key={project.slug}>
                        <Link
                          href={`/projects/${project.slug}`}
                          aria-current={active ? "page" : undefined}
                          className={`flex h-[30px] items-center rounded-[6px] px-2 text-[13.5px] transition-colors ${
                            active ? "bg-white/[0.09] text-fg" : "text-fg-2 hover:text-fg"
                          }`}
                        >
                          <span className="truncate">{project.title}</span>
                        </Link>
                      </li>
                    );
                  })}
                  {hidden > 0 && (
                    <li>
                      <Link
                        href={`/projects?category=${category.slug}`}
                        className="flex h-[30px] items-center px-2 text-[13px] text-amber hover:underline"
                      >
                        {hidden} more
                      </Link>
                    </li>
                  )}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-line px-4 py-3">
        <MusicPlayer up />
        <div className="mt-2.5 flex items-center justify-between">
          <div className="-ml-1.5 flex">
            {LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                target={link.id === "email" ? undefined : "_blank"}
                rel="noopener noreferrer"
                aria-label={link.label}
                title={link.label}
                className="flex size-7 items-center justify-center rounded-[6px] text-fg-3 transition-colors hover:text-fg"
              >
                <link.icon size={15} aria-hidden />
              </a>
            ))}
          </div>
          <span className="text-[12px] text-fg-3" title="Time in Ankara, UTC+3">
            <AnkaraClock />
          </span>
        </div>
      </div>
    </aside>
  );
}
