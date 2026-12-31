"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { AppImage } from "@/src/shared/components/app-image";
import { useGalleryImagesQuery } from "@/src/features/gallery/api/get-gallery-images";
import { Link } from "@/src/i18n/navigation";
import styles from "@/src/features/home/styles/rove-home.module.css";

export function HomeGallerySection() {
  const { data: galleryImages, isLoading } = useGalleryImagesQuery(true, 15);
  const t = useTranslations("Gallery");
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalIndex, setModalIndex] = useState<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const images = galleryImages ?? [];
  const total = images.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;

  useEffect(() => {
    if (modalIndex === null || total === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalIndex(null);
      if (e.key === "ArrowLeft") {
        setModalIndex((prev) => (prev === null ? null : (prev - 1 + total) % total));
      }
      if (e.key === "ArrowRight") {
        setModalIndex((prev) => (prev === null ? null : (prev + 1) % total));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalIndex, total]);

  const stepGallery = (delta: number) => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev + delta + total) % total);
  };

  const formatNum = (n: number) => String(n).padStart(2, "0");

  // Only show distinct non-active photos in the side bento (zero duplicate imagery)
  const otherImages = Array.from(
    { length: Math.min(3, Math.max(0, total - 1)) },
    (_, offset) => {
      const idx = (safeIndex + offset + 1) % total;
      return { img: images[idx], idx };
    },
  );

  const sideGridClass =
    otherImages.length === 1
      ? styles.gallerySideOne
      : otherImages.length === 2
        ? styles.gallerySideTwo
        : styles.gallerySideThree;

  return (
    <section
      id="gallery"
      aria-labelledby="journal-title"
      className={`${styles.section} ${styles.gallerySection}`}
    >
      <div className={styles.wrap}>
        {/* ROVE Header Row with Top Controls */}
        <div className={styles.sectionHead}>
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              <span>{t("eyebrow")}</span>
            </p>

            <h2 id="journal-title">
              {t("titlePrefix")}
              <br />
              <em>{t("titleHighlight")}</em>
            </h2>
          </div>

          <div className={styles.sectionHeadLead}>
            <p>{t("subtitle")}</p>

            {!isLoading && total > 0 && (
              <div className={styles.galleryHeadActions}>
                {total > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label={t("previousPhotograph")}
                      onClick={() => stepGallery(-1)}
                      className={styles.galleryCircleBtn}
                    >
                      <ArrowLeft size={16} strokeWidth={2.1} />
                    </button>

                    <span className={styles.galleryCounter}>
                      {formatNum(safeIndex + 1)} / {formatNum(total)}
                    </span>

                    <button
                      type="button"
                      aria-label={t("nextPhotograph")}
                      onClick={() => stepGallery(1)}
                      className={styles.galleryCircleBtn}
                    >
                      <ArrowRight size={16} strokeWidth={2.1} />
                    </button>
                  </>
                )}

                <Link href="/gallery" className={`${styles.btn} ${styles.outline}`}>
                  <span>{t("viewAllPhotos")}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className={styles.galleryMosaic}>
            <div className="h-[472px] animate-pulse rounded-[24px] bg-[#dfe6e0]" />
            <div className={`${styles.gallerySideStack} ${styles.gallerySideTwo}`}>
              <div className="animate-pulse rounded-[20px] bg-[#dfe6e0]" />
              <div className="animate-pulse rounded-[20px] bg-[#dfe6e0]" />
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && total === 0 && (
          <div className="flex flex-col items-center rounded-[24px] border border-dashed border-[#cad4ce] bg-white px-6 py-14 text-center">
            <span className="mb-4 grid size-14 place-items-center rounded-full bg-[#eef3ef] text-[#0b695d]">
              <Camera size={24} strokeWidth={1.9} />
            </span>
            <h3 className="text-xl font-bold text-[#182321] sm:text-2xl">
              {t("emptyTitle")}
            </h3>
            <p className="mt-2 max-w-[460px] text-sm text-[#626d6b] sm:text-base">
              {t("emptyDescription")}
            </p>
            <Link href="/trips" className={`${styles.btn} ${styles.dark} mt-6`}>
              <span>{t("exploreTours")}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}

        {/* Borderless Architectural Bento Mosaic */}
        {!isLoading && total > 0 && (
          <div
            className={`${styles.galleryMosaic} ${
              otherImages.length === 0 ? styles.galleryMosaicSingle : ""
            }`}
            aria-label={t("journalAriaLabel")}
          >
            {/* Primary Spotlight Photo */}
            <button
              type="button"
              onClick={() => setModalIndex(safeIndex)}
              aria-label={t("viewFullImage")}
              className={`group ${styles.galleryHeroTile} ${
                otherImages.length === 0 ? styles.galleryHeroTileSingle : ""
              }`}
            >
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={images[safeIndex].id}
                  initial={shouldReduceMotion ? false : { opacity: 0.4 }}
                  animate={{ opacity: 1 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0.4 }}
                  transition={{ duration: 0.24, ease: "easeOut" }}
                  className="absolute inset-0 z-0"
                >
                  <AppImage
                    src={images[safeIndex].imageUrl}
                    alt={t("photoAlt", { id: images[safeIndex].id })}
                    fill
                    sizes="(max-width: 880px) 100vw, 58vw"
                    className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </motion.div>
              </AnimatePresence>

              <span className={styles.galleryScrim} aria-hidden="true" />

              <div className={styles.galleryHeroFoot}>

                <span className={`${styles.galleryGlassBtn} ml-auto`} aria-hidden="true">
                  <ArrowUpRight size={19} strokeWidth={2} />
                </span>
              </div>
            </button>

            {/* Distinct Companion Frames (Never duplicates active spotlight) */}
            {otherImages.length > 0 && (
              <div className={`${styles.gallerySideStack} ${sideGridClass}`}>
                {otherImages.map(({ img, idx }) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={t("photoAlt", { id: img.id })}
                    className={`group ${styles.gallerySideTile}`}
                  >
                    <AppImage
                      src={img.imageUrl}
                      alt={t("photoAlt", { id: img.id })}
                      fill
                      sizes="(max-width: 580px) 48vw, 32vw"
                      className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <span className={styles.gallerySideShade} aria-hidden="true" />
                    <span className={styles.galleryGlassBtn} aria-hidden="true">
                      <Plus size={18} strokeWidth={2} />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ROVE Dialog Lightbox */}
      {modalIndex !== null && total > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("tourInformation")}
          onClick={() => setModalIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d2625]/80 p-4 backdrop-blur-[5px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88vh] w-full max-w-[690px] overflow-auto rounded-[24px] bg-white text-[#182321] shadow-[0_25px_90px_rgba(9,38,42,0.34)]"
          >
            <button
              type="button"
              aria-label={t("closeDialog")}
              onClick={() => setModalIndex(null)}
              className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-white text-[#182321] shadow-sm transition hover:bg-[#edf2ec] cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="relative h-[min(56vh,420px)] w-full bg-[#192a27]">
              <AppImage
                src={images[modalIndex].imageUrl}
                alt={t("photoAlt", { id: images[modalIndex].id })}
                fill
                sizes="690px"
                className="object-cover"
              />
            </div>

            <div className="p-7">


              <div className="flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setModalIndex((modalIndex - 1 + total) % total)}
                  className={`${styles.btn} ${styles.outline}`}
                >
                  ← {t("previous")}
                </button>

                <span className="text-sm font-bold text-[#626d6b] tabular-nums">
                  {formatNum(modalIndex + 1)} / {formatNum(total)}
                </span>

                <button
                  type="button"
                  onClick={() => setModalIndex((modalIndex + 1) % total)}
                  className={`${styles.btn} ${styles.dark}`}
                >
                  {t("next")} →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
