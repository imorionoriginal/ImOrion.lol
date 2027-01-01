"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock, Search as SearchIcon } from "lucide-react";
import Logo from "@/components/Logo";
import MusicPlayer from "@/components/MusicPlayer";
import { NAV, SITE } from "@/content/site";
import { ADMIN_URL, useIsAdmin } from "@/lib/admin";
import { openSearch } from "@/lib/search";

/** The bar on the home page, and on every page where the sidebar does not fit. */
export default function Header({ home = false }: { home?: boolean }) {
  const pathname = usePathname();
  const admin = useIsAdmin();

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between gap-3 px-5 sm:px-8 ${
        home ? "" : "border-b border-line bg-[rgb(4_4_7/0.82)] backdrop-blur-xl lg:hidden"
      }`}
    >
      <Link
        href="/"
        aria-label={`${SITE.name}, home`}
        className="-m-2 flex items-center gap-2 p-2 text-[15px] font-semibold tracking-[-0.015em]"
      >
        <Logo size={16} />
        <span className="hidden sm:inline">{SITE.name}</span>
      </Link>
      <div className="flex items-center gap-1">
        <nav aria-label="Main" className="flex items-center">
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`px-2.5 py-2 text-[14px] transition-colors sm:px-3 ${
                  active ? "text-amber" : "text-fg-2 hover:text-fg"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <button
          type="button"
          onClick={openSearch}
          aria-label="Search"
          title="Search (Ctrl K)"
          className="flex size-9 items-center justify-center text-fg-2 transition-colors hover:text-fg"
        >
          <SearchIcon size={16} aria-hidden />
        </button>
        {admin && (
          <a
            href={ADMIN_URL}
            aria-label="Admin panel"
            title="Admin panel"
            className="flex size-9 items-center justify-center text-amber transition-colors hover:text-fg"
          >
            <Lock size={16} aria-hidden />
          </a>
        )}
        <MusicPlayer />
      </div>
    </header>
  );
}
