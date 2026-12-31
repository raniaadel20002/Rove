"use client";

import { AppImage } from "@/src/shared/components/app-image";

interface BlogDetailHeroProps {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
}

export function BlogDetailHero({
  title,
  description,
  imageUrl,
}: BlogDetailHeroProps) {
  const heroImageSrc = imageUrl || "/images/rove/heroes/hero-blogs.webp";

  return (
    <header className="relative flex min-h-[360px] w-full items-center overflow-hidden bg-[#182321] sm:min-h-[420px] lg:min-h-[470px]">
      <AppImage
        src={heroImageSrc}
        alt={title}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#182321]/56 via-[#182321]/22 to-transparent"
      />

      <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-[1330px] py-10 sm:w-[calc(100%-48px)] lg:w-[calc(100%-104px)]">
        <div className="max-w-[740px] text-left">
          <h1 className="font-heading text-3xl font-bold leading-[1.08] tracking-[-0.04em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-4xl lg:text-[48px]">
            {title}
          </h1>

          {description ? (
            <p className="mt-4 max-w-[580px] text-sm font-normal leading-relaxed text-[#f4f6f4] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] sm:text-base lg:text-[17px]">
              {description}
            </p>
          ) : null}
        </div>
      </div>
    </header>
  );
}
