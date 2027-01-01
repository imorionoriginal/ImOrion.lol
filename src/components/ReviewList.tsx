"use client";

import { useState } from "react";
import Image from "next/image";
import { Star } from "lucide-react";
import { REVIEWS } from "@/content/reviews";

const LANGUAGES = [
  { id: "en", label: "English" },
  { id: "tr", label: "Türkçe" },
] as const;

type Language = (typeof LANGUAGES)[number]["id"];

export default function ReviewList() {
  const [language, setLanguage] = useState<Language>("en");

  return (
    <>
      <div role="group" aria-label="Review language" className="flex gap-5 text-[14px]">
        {LANGUAGES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLanguage(item.id)}
            aria-pressed={language === item.id}
            className={`border-b-2 py-1.5 transition-colors ${
              language === item.id ? "border-amber text-fg" : "border-transparent text-fg-2 hover:text-fg"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4 border-b border-line">
        {REVIEWS.map((review) => (
          <section key={review.id} id={review.id} className="border-t border-line py-6">
            <div className="flex items-center gap-3">
              {review.avatar ? (
                <Image
                  src={review.avatar}
                  alt=""
                  width={40}
                  height={40}
                  className="size-10 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-panel">
                  {review.name.charAt(0)}
                </span>
              )}
              <div className="min-w-0 flex-1 leading-snug">
                <h2 className="text-[15px] font-medium">{review.name}</h2>
                {review.role && <p className="text-[13px] text-fg-3">{review.role}</p>}
              </div>
              <p className="flex items-center gap-1 text-[14px] text-fg-2" aria-label={`${review.rating} out of 5`}>
                <Star size={13} strokeWidth={0} fill="currentColor" className="text-amber" aria-hidden />
                {review.rating}
              </p>
            </div>
            <blockquote lang={language} className="mt-3.5 max-w-[62ch] text-[16px] leading-[1.65]">
              “{language === "tr" && review.textTr ? review.textTr : review.text}”
            </blockquote>
          </section>
        ))}
      </div>
    </>
  );
}
