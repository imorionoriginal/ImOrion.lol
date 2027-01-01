import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Toc, { type TocItem } from "@/components/docs/Toc";

type PageLink = { href: string; label: string };

export default function DocPage({
  title,
  lede,
  up = [],
  actions,
  toc,
  prev,
  next,
  children,
}: {
  title: string;
  lede?: ReactNode;
  /** The pages above this one. */
  up?: PageLink[];
  actions?: ReactNode;
  toc?: TocItem[];
  prev?: PageLink;
  next?: PageLink;
  children: ReactNode;
}) {
  return (
    <div className="page-in mx-auto flex max-w-[1060px] gap-12 px-5 pb-16 pt-20 sm:px-8 lg:px-10 lg:pt-12">
      <article className="min-w-0 flex-1">
        {up.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap gap-1.5 text-[13px] text-fg-3">
            {up.map((page) => (
              <span key={page.href} className="flex gap-1.5">
                <Link href={page.href} className="hover:text-fg">
                  {page.label}
                </Link>
                <span aria-hidden>/</span>
              </span>
            ))}
            <span aria-current="page">{title}</span>
          </nav>
        )}
        <h1 className="display text-[30px] sm:text-[34px]">{title}</h1>
        {lede && <p className="mt-2.5 max-w-[62ch] text-[16px] leading-relaxed text-fg-2">{lede}</p>}
        {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}

        <div className="mt-8">{children}</div>

        {(prev || next) && (
          <nav aria-label="More pages" className="mt-14 flex justify-between gap-6 border-t border-line pt-5 text-[14px]">
            {prev ? (
              <Link href={prev.href} className="flex items-center gap-2 font-medium hover:text-amber">
                <ArrowLeft size={15} aria-hidden /> {prev.label}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={next.href} className="flex items-center gap-2 text-right font-medium hover:text-amber">
                {next.label} <ArrowRight size={15} aria-hidden />
              </Link>
            )}
          </nav>
        )}

        <footer className="mt-10 flex flex-wrap justify-between gap-2 text-[13px] text-fg-3">
          <span>© 2027 ImOrionOriginal</span>
          <span>Made for fun in Ankara</span>
        </footer>
      </article>

      {toc && toc.length > 1 && <Toc items={toc} />}
    </div>
  );
}
