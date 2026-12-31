"use client";

import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

import { Link, useRouter } from "@/src/i18n/navigation";
import { useTripTypesQuery } from "@/src/features/categories/api/get-trip-types";
import { useDestinationsQuery } from "@/src/features/categories/api/get-destinations";
import { AppImage } from "@/src/shared/components/app-image";
import { useSiteSettings } from "@/src/shared/components/site-settings-provider";
import { getSiteSetting } from "@/src/shared/config/site-settings";
import { getApiLanguage } from "@/src/i18n/locales";
import { getApiUrl } from "@/src/shared/config/api";
import styles from "@/src/features/home/styles/rove-home.module.css";

function getTodayDateValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export type PublicHeroImage = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
};

const AUTOPLAY_INTERVAL_MS = 5500;

const FALLBACK_HERO_SLIDES: PublicHeroImage[] = [
  {
    id: "fallback-hero",
    title: "",
    description: "",
    imageUrl: "/images/rove/hero-v2.webp",
    displayOrder: 1,
  },
];

function resolveHeroImageUrl(imageUrl: string) {
  if (!imageUrl) return "/images/rove/hero-v2.webp";
  if (imageUrl.startsWith("/") || /^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }
  return getApiUrl(imageUrl);
}

export function HeroSection({
  initialSlides,
}: {
  initialSlides?: PublicHeroImage[];
}) {
  const tHero = useTranslations("RoveHome.hero");
  const tFinder = useTranslations("RoveHome.finder");
  const locale = useLocale();
  const apiLanguage = getApiLanguage(locale);
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const settings = useSiteSettings();
  const { data: tripTypes } = useTripTypesQuery();
  const { data: destinations } = useDestinationsQuery(false);

  const region = getSiteSetting(settings, "site.contact.address.region");
  const country = getSiteSetting(settings, "site.contact.address.country");
  const locationCaption =
    [region, country].filter(Boolean).join(", ") || tHero("caption");

  const heroImagesQuery = useQuery({
    queryKey: ["public", "hero-images", apiLanguage],
    queryFn: async (): Promise<PublicHeroImage[]> => {
      const response = await fetch(
        getApiUrl("/api/HeroImage/GetAll?PageNumber=1&PageSize=20"),
        {
          headers: {
            Accept: "application/json, text/plain, */*",
            "Accept-Language": apiLanguage,
          },
        },
      );
      if (!response.ok) return [];
      const body = (await response.json()) as {
        success?: boolean;
        data?: PublicHeroImage[];
      };
      if (!body?.success || !Array.isArray(body.data)) return [];
      return [...body.data].sort((a, b) => a.displayOrder - b.displayOrder);
    },
    initialData:
      initialSlides && initialSlides.length > 0 ? initialSlides : undefined,
    staleTime: 60_000,
  });

  const slides = useMemo(
    () =>
      heroImagesQuery.data && heroImagesQuery.data.length > 0
        ? heroImagesQuery.data
        : FALLBACK_HERO_SLIDES,
    [heroImagesQuery.data],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [timerResetTick, setTimerResetTick] = useState(0);

  const safeIndex = activeIndex % slides.length;
  const activeSlide = slides[safeIndex] ?? FALLBACK_HERO_SLIDES[0];

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
    setTimerResetTick((tick) => tick + 1);
  }, [slides.length]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
    setTimerResetTick((tick) => tick + 1);
  }, [slides.length]);

  const handleSelectSlide = useCallback((index: number) => {
    setActiveIndex(index);
    setTimerResetTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timeoutId = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearTimeout(timeoutId);
  }, [safeIndex, slides.length, timerResetTick]);

  const [selectedTypeId, setSelectedTypeId] = useState<string>("");
  const [selectedDestinationId, setSelectedDestinationId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const minDate = getTodayDateValue();

  const activities =
    tripTypes?.map((type) => ({ id: type.id, name: type.name.trim() })) ?? [];

  function handleFinderSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const dateInput = form.elements.namedItem("date");

    if (dateInput instanceof HTMLInputElement) {
      dateInput.min = getTodayDateValue();
    }

    if (!form.reportValidity()) return;

    const params = new URLSearchParams();
    if (selectedDestinationId) params.set("destinationId", selectedDestinationId);
    if (selectedTypeId) params.set("typeId", selectedTypeId);
    if (selectedDate) params.set("date", selectedDate);

    const query = params.toString();
    router.push(query ? `/trips?${query}` : "/trips");
  }

  const slideTitle = activeSlide.title?.trim();
  const slideDescription = activeSlide.description?.trim();

  return (
    <section aria-label={tHero("ariaLabel")} className={styles.hero}>
      <div className={`${styles.heroInner} ${styles.wrap}`}>
        {/* Left Sage Card */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className={styles.heroContent}
        >
          <div className={`${styles.eyebrow} ${styles.heroEyebrow}`}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            <span>{tHero("eyebrow")}</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="w-full"
            >
              {slideTitle ? (
                <h1 className={styles.heroTitleDynamic}>{slideTitle}</h1>
              ) : (
                <h1
                  className={styles.heroTitle}
                  style={locale !== "en" ? { whiteSpace: "normal" } : undefined}
                >
                  {tHero("titleLine1")}
                  <br />
                  <em>{tHero("titleHighlight")}</em>
                </h1>
              )}

              <p className={styles.heroDesc}>
                {slideDescription || tHero("description")}
              </p>
            </motion.div>
          </AnimatePresence>

          <Link href="/trips" className={`${styles.btn} ${styles.heroBtn}`}>
            {tHero("cta")}
          </Link>
        </motion.div>

        {/* Right Media Card */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className={styles.heroMedia}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={shouldReduceMotion ? false : { opacity: 0.4, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0.4 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <AppImage
                src={resolveHeroImageUrl(activeSlide.imageUrl)}
                alt={slideTitle || tHero("imageAlt")}
                fill
                priority={safeIndex === 0}
                sizes="(max-width: 880px) 100vw, 58vw"
                className="object-cover object-center"
              />
            </motion.div>
          </AnimatePresence>

          <div className={styles.heroMediaShade} aria-hidden="true" />
          <div className={styles.heroCaption}>{locationCaption}</div>

          {slides.length > 1 ? (
            <>
              <div className="absolute left-3 top-3 sm:left-[18px] sm:top-[18px] z-10 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous slide"
                  className="grid size-9 sm:size-10 place-items-center rounded-full border border-white/40 bg-[#142f30]/45 text-white backdrop-blur-md transition-all hover:bg-white hover:text-[#182321] cursor-pointer"
                >
                  <ChevronLeft size={18} strokeWidth={2.4} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next slide"
                  className="grid size-9 sm:size-10 place-items-center rounded-full border border-white/40 bg-[#142f30]/45 text-white backdrop-blur-md transition-all hover:bg-white hover:text-[#182321] cursor-pointer"
                >
                  <ChevronRight size={18} strokeWidth={2.4} />
                </button>
              </div>

              <div
                className="absolute bottom-[52px] sm:bottom-[82px] right-[18px] z-10 flex items-center gap-1.5 rounded-full bg-[#142f30]/45 px-2.5 py-1.5 backdrop-blur-md"
                role="tablist"
                aria-label="Hero slide indicators"
              >
                {slides.map((slide, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => handleSelectSlide(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      aria-selected={isActive}
                      role="tab"
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        isActive
                          ? "w-5 bg-[#d4f83f]"
                          : "w-2 bg-white/55 hover:bg-white"
                      }`}
                    />
                  );
                })}
              </div>
            </>
          ) : null}
        </motion.div>
      </div>

      {/* Overlapping Floating 3-Field + Search Finder */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className={styles.heroBottom}
      >
        <form onSubmit={handleFinderSubmit} className={styles.finder}>
          <div className={styles.finderField}>
            <span className={styles.fieldIcon} aria-hidden="true">
              <MapPin size={19} strokeWidth={2} />
            </span>
            <div className={styles.finderFieldBody}>
              <label htmlFor="finder-where">{tFinder("whereLabel")}</label>
              <select
                id="finder-where"
                value={selectedDestinationId}
                onChange={(e) => setSelectedDestinationId(e.target.value)}
              >
                <option value="">{tFinder("allDestinations")}</option>
                {destinations?.map((destination) => (
                  <option key={destination.id} value={String(destination.id)}>
                    {destination.name.trim()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.finderField}>
            <span className={styles.fieldIcon} aria-hidden="true">
              <Sparkles size={19} strokeWidth={2} />
            </span>
            <div className={styles.finderFieldBody}>
              <label htmlFor="finder-what">{tFinder("whatLabel")}</label>
              <select
                id="finder-what"
                value={selectedTypeId}
                onChange={(e) => setSelectedTypeId(e.target.value)}
              >
                <option value="">{tFinder("allExperiences")}</option>
                {activities.map((activity) => (
                  <option key={activity.id} value={String(activity.id)}>
                    {activity.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.finderField}>
            <span className={styles.fieldIcon} aria-hidden="true">
              <Calendar size={19} strokeWidth={2} />
            </span>
            <div className={styles.finderFieldBody}>
              <label htmlFor="finder-when">{tFinder("whenLabel")}</label>
              <input
                id="finder-when"
                name="date"
                type="date"
                aria-label={tFinder("whenAria")}
                min={minDate}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className={`${styles.btn} ${styles.searchBtn}`}>
            <Search size={19} strokeWidth={2.4} aria-hidden="true" />
            <span>{tFinder("submit")}</span>
          </button>
        </form>
      </motion.div>
    </section>
  );
}
