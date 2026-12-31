"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { useTranslations } from "next-intl";

import { useTripTypesQuery } from "@/src/features/categories/api/get-trip-types";
import { CategoryCard } from "@/src/features/categories/components/category-card";
import styles from "@/src/features/home/styles/rove-home.module.css";

interface CategoriesSectionProps {
  selectedTypeId?: number;
  onSelectType?: (typeId: number) => void;
}

export function CategoriesSection({
  selectedTypeId,
  onSelectType,
}: CategoriesSectionProps = {}) {
  const { data: tripTypes, isLoading, error } = useTripTypesQuery();
  const t = useTranslations("RoveHome.types");
  const shouldReduceMotion = useReducedMotion();

  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragMovedRef = useRef(false);
  const pointerStartXRef = useRef<number | null>(null);
  const resetDragTimerRef = useRef<number | null>(null);
  const wheelTargetRef = useRef(0);
  const wheelAnimationRef = useRef<ReturnType<typeof animate> | null>(null);

  const x = useMotionValue(0);
  const [bounds, setBounds] = useState({ min: 0, max: 0, canScroll: false });

  const scheduleDragReset = useCallback(() => {
    if (resetDragTimerRef.current !== null) {
      window.clearTimeout(resetDragTimerRef.current);
    }
    resetDragTimerRef.current = window.setTimeout(() => {
      dragMovedRef.current = false;
      resetDragTimerRef.current = null;
    }, 60);
  }, []);

  const measureBounds = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const maxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth);
    const isRtl = getComputedStyle(viewport).direction === "rtl";
    const min = isRtl ? 0 : -maxScroll;
    const max = isRtl ? maxScroll : 0;
    const canScroll = maxScroll > 1;

    setBounds((prev) =>
      prev.min === min && prev.max === max && prev.canScroll === canScroll
        ? prev
        : { min, max, canScroll },
    );

    const currentX = x.get();
    const clampedX = Math.max(min, Math.min(max, currentX));
    if (clampedX !== currentX) {
      x.set(clampedX);
    }
    wheelTargetRef.current = clampedX;
  }, [x]);

  useEffect(() => {
    measureBounds();
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || typeof ResizeObserver === "undefined") {
      return undefined;
    }

    const observer = new ResizeObserver(() => {
      measureBounds();
    });
    observer.observe(viewport);
    observer.observe(track);
    return () => observer.disconnect();
  }, [measureBounds, tripTypes?.length]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || shouldReduceMotion || !bounds.canScroll) {
      return undefined;
    }

    const onWheel = (event: WheelEvent) => {
      const horizontalDelta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.shiftKey
            ? event.deltaY
            : 0;

      if (horizontalDelta === 0) return;

      event.preventDefault();
      const currentX = x.get();
      const base = wheelAnimationRef.current ? wheelTargetRef.current : currentX;
      const nextTarget = Math.max(
        bounds.min,
        Math.min(bounds.max, base - horizontalDelta),
      );

      wheelTargetRef.current = nextTarget;
      wheelAnimationRef.current?.stop();
      wheelAnimationRef.current = animate(x, nextTarget, {
        type: "spring",
        stiffness: 220,
        damping: 28,
        mass: 0.75,
        onComplete: () => {
          wheelAnimationRef.current = null;
        },
      });
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, [bounds.canScroll, bounds.max, bounds.min, shouldReduceMotion, x]);

  useEffect(() => {
    return () => {
      wheelAnimationRef.current?.stop();
      if (resetDragTimerRef.current !== null) {
        window.clearTimeout(resetDragTimerRef.current);
      }
    };
  }, []);

  const handleFocusCapture = (event: React.FocusEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !bounds.canScroll) return;
    const viewport = viewportRef.current;
    const target = event.target as HTMLElement | null;
    if (!viewport || !target) return;

    if (viewport.scrollLeft !== 0) {
      viewport.scrollLeft = 0;
    }

    const viewportRect = viewport.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const currentX = x.get();

    let nextX = currentX;
    if (targetRect.left < viewportRect.left) {
      nextX = currentX + (viewportRect.left - targetRect.left) + 8;
    } else if (targetRect.right > viewportRect.right) {
      nextX = currentX - (targetRect.right - viewportRect.right) - 8;
    }

    if (nextX !== currentX) {
      const clamped = Math.max(bounds.min, Math.min(bounds.max, nextX));
      wheelTargetRef.current = clamped;
      wheelAnimationRef.current?.stop();
      wheelAnimationRef.current = animate(x, clamped, {
        type: "spring",
        stiffness: 240,
        damping: 30,
        mass: 0.75,
        onComplete: () => {
          wheelAnimationRef.current = null;
        },
      });
    }
  };

  if (isLoading) {
    return (
      <section id="types" className={`${styles.wrap} ${styles.tourTypes}`}>
        <div className="mb-[25px] max-w-[460px]">
          <div className="h-3.5 w-32 animate-pulse rounded bg-[#e8eeea]" />
          <div className="mt-4 h-11 w-full animate-pulse rounded-xl bg-[#e8eeea]" />
        </div>
        <div className={styles.typeViewport}>
          <div className={styles.typeGrid}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="aspect-[0.82] animate-pulse rounded-[20px] bg-[#edf2ec]"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error || !tripTypes || tripTypes.length === 0) {
    return null;
  }

  return (
    <section
      id="types"
      aria-labelledby="types-title"
      className={`${styles.wrap} ${styles.tourTypes}`}
    >
      <div className={styles.typesHead}>
        <div>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            <span>{t("eyebrow")}</span>
          </p>

          <h2 id="types-title">
            {t("titlePrefix")} <em>{t("titleHighlight")}</em>
          </h2>
        </div>

        <p className={styles.typesHeadLead}>{t("subtitle")}</p>
      </div>

      <div
        ref={viewportRef}
        className={`${styles.typeViewport} ${
          shouldReduceMotion ? styles.typeViewportNative : ""
        }`}
        onScroll={() => {
          if (!shouldReduceMotion && viewportRef.current?.scrollLeft) {
            viewportRef.current.scrollLeft = 0;
          }
        }}
        onFocusCapture={handleFocusCapture}
      >
        <motion.div
          ref={trackRef}
          className={`${styles.typeGrid} ${
            bounds.canScroll && !shouldReduceMotion
              ? styles.typeGridDraggable
              : ""
          }`}
          aria-label={t("eyebrow")}
          style={shouldReduceMotion ? undefined : { x }}
          drag={bounds.canScroll && !shouldReduceMotion ? "x" : false}
          dragConstraints={{ left: bounds.min, right: bounds.max }}
          dragElastic={0.08}
          dragMomentum
          dragTransition={{
            power: 0.34,
            timeConstant: 230,
            bounceStiffness: 260,
            bounceDamping: 30,
          }}
          whileDrag={{ cursor: "grabbing" }}
          onDragStart={() => {
            wheelAnimationRef.current?.stop();
            wheelAnimationRef.current = null;
            dragMovedRef.current = true;
          }}
          onDragEnd={scheduleDragReset}
          onPointerDown={(event) => {
            pointerStartXRef.current = event.clientX;
            if (resetDragTimerRef.current !== null) {
              window.clearTimeout(resetDragTimerRef.current);
              resetDragTimerRef.current = null;
            }
            dragMovedRef.current = false;
          }}
          onPointerMove={(event) => {
            if (
              pointerStartXRef.current !== null &&
              Math.abs(event.clientX - pointerStartXRef.current) > 6
            ) {
              dragMovedRef.current = true;
            }
          }}
          onPointerUp={() => {
            pointerStartXRef.current = null;
            if (dragMovedRef.current) {
              scheduleDragReset();
            }
          }}
          onClickCapture={(event) => {
            if (dragMovedRef.current) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
        >
          {tripTypes.map((tripType) => (
            <CategoryCard
              key={tripType.id}
              tripType={tripType}
              subtitle={t("cardSubtitle")}
              isSelected={selectedTypeId === tripType.id}
              onSelect={onSelectType}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
