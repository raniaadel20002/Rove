"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, MessageSquare, RotateCcw, Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Review } from "@/src/features/tours/api/get-reviews";
import { getPaginationItems } from "@/src/shared/utils/pagination";
import { AddReviewForm } from "./add-review-form";

const TRIP_REVIEWS_INITIAL_COUNT = 2;
const TRIP_REVIEWS_PER_PAGE = 6;

interface TripReviewsProps {
  tripId: number;
  reviews: Review[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

function getTripReviewsListClass(count: number): string {
  if (count === 2 || count === 4 || count === 6) {
    return "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-1";
  }
  if (count === 5) {
    return "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-1 [&>*:last-child]:md:col-span-2 [&>*:last-child]:xl:col-span-1";
  }
  return "grid grid-cols-1 gap-4";
}

export function TripReviews({
  tripId,
  reviews,
  isLoading = false,
  isError = false,
  onRetry,
}: TripReviewsProps) {
  const locale = useLocale();
  const t = useTranslations("TripsPage.single.reviews");
  const tReviews = useTranslations("Reviews");
  const tStates = useTranslations("TripsPage.single.states");
  const [expanded, setExpanded] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const sectionRef = useRef<HTMLElement | null>(null);

  const averageScore = reviews.length
    ? reviews.reduce((acc, r) => acc + r.rate, 0) / reviews.length
    : 0;

  const scoreCounts = [5, 4, 3, 2, 1].map((star) => {
    return reviews.filter((r) => r.rate === star).length;
  });

  const totalPages = Math.ceil(reviews.length / TRIP_REVIEWS_PER_PAGE);
  const safeCurrentPage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1;
  const visibleReviews = expanded
    ? reviews.slice(
        (safeCurrentPage - 1) * TRIP_REVIEWS_PER_PAGE,
        safeCurrentPage * TRIP_REVIEWS_PER_PAGE,
      )
    : reviews.slice(0, TRIP_REVIEWS_INITIAL_COUNT);
  const paginationItems = getPaginationItems(safeCurrentPage, totalPages);

  function goToPage(nextPage: number) {
    setCurrentPage(nextPage);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section
      ref={sectionRef}
      id="trip-reviews"
      className="scroll-mt-24 rounded-3xl border border-[#dfe9e6] bg-white p-6 shadow-[0_4px_25px_rgba(6,62,66,0.04)] sm:p-8"
    >
      <div className="mb-8 flex items-center gap-3 border-b border-[#dfe9e6] pb-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0f6f3] text-[var(--color-ocean)]">
          <MessageSquare size={18} />
        </div>
        <div className="flex flex-wrap items-baseline gap-2">
          <h2 className="text-xl font-bold text-[var(--color-deep-ocean)] sm:text-2xl">
            {t("title")}
          </h2>
          <span className="text-sm font-semibold text-[var(--color-muted)]">
            ({reviews.length})
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-8 xl:flex-row xl:items-start xl:gap-10">
        {/* Left/Top: Overall Scorecard */}
        <div className="flex w-full shrink-0 flex-col gap-5 rounded-2xl border border-[#dfe9e6] bg-[#f7fbfd] p-6 sm:p-7 xl:w-[270px]">
          <div className="flex items-baseline gap-3">
            <span className="text-5xl font-black text-[var(--color-deep-ocean)]">
              {reviews.length > 0 ? averageScore.toFixed(1) : "0.0"}
            </span>
            <div className="flex min-w-0 flex-col">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => {
                  const filledCount = reviews.length > 0 ? Math.round(averageScore) : 0;
                  return (
                    <Star
                      key={i}
                      size={16}
                      className={
                        i < filledCount
                          ? "fill-[#0f9a74] text-[#0f9a74]"
                          : "fill-slate-200 text-slate-200"
                      }
                    />
                  );
                })}
              </div>
              <span className="mt-1 text-xs font-semibold text-[var(--color-muted)]">
                {t("basedOn", { count: reviews.length })}
              </span>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2.5 border-t border-[#dfe9e6] pt-2">
            {[5, 4, 3, 2, 1].map((star, index) => {
              const count = scoreCounts[index];
              const percentage = reviews.length
                ? (count / reviews.length) * 100
                : 0;

              return (
                <div key={star} className="flex items-center gap-3 text-xs font-medium text-[var(--color-muted)]">
                  <span className="w-3 shrink-0 text-right font-bold">{star}</span>
                  <Star size={13} className="shrink-0 fill-[#0f9a74] text-[#0f9a74]" />
                  <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#dfe9e6]">
                    <div
                      className="absolute left-0 top-0 h-full rounded-full bg-[var(--color-ocean)] transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="min-w-8 shrink-0 text-right font-mono text-[var(--color-muted)]">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right/Bottom: Reviews List */}
        <div className="w-full min-w-0 flex-1 space-y-5">
          {isLoading && reviews.length === 0 ? (
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl border border-[#dfe9e6] bg-[#f7fbfd]"
                />
              ))}
            </div>
          ) : isError && reviews.length === 0 ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-8 text-center">
              <p className="font-semibold text-rose-700">{tStates("loadErrorDescription")}</p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-50 cursor-pointer"
                >
                  <RotateCcw size={14} />
                  <span>{tStates("retry")}</span>
                </button>
              )}
            </div>
          ) : visibleReviews.length > 0 ? (
            <>
              <div className={getTripReviewsListClass(visibleReviews.length)}>
                {visibleReviews.map((review) => {
                  const initials = `${review.firstName?.[0] || ""}${review.lastName?.[0] || ""}`.toUpperCase() || "U";
                  return (
                    <article
                      key={review.id}
                      className="flex min-w-0 flex-col rounded-2xl border border-[#dfe9e6] bg-white p-5 shadow-xs transition-all hover:border-[#b4d3ce] sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f0f6f3] font-bold text-[var(--color-ocean)]">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <h4 className="truncate font-bold text-[var(--color-deep-ocean)]">
                              {review.firstName} {review.lastName}
                            </h4>
                            <p className="text-xs text-[var(--color-muted)]">
                              {new Date(review.createdAt).toLocaleDateString(locale, {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={15}
                              className={
                                i < review.rate
                                  ? "fill-[#0f9a74] text-[#0f9a74]"
                                  : "fill-slate-200 text-slate-200"
                              }
                            />
                          ))}
                        </div>
                      </div>

                      <p className="mt-3.5 flex-1 text-sm leading-relaxed text-[var(--color-muted)] break-words [overflow-wrap:anywhere]">
                        {review.comment}
                      </p>
                    </article>
                  );
                })}
              </div>

              {reviews.length > TRIP_REVIEWS_INITIAL_COUNT && (
                <div className="flex flex-col items-center gap-4 pt-2">
                  {expanded && totalPages > 1 && (
                    <nav
                      aria-label="Trip reviews pagination"
                      className="flex flex-wrap items-center justify-center gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => goToPage(Math.max(1, safeCurrentPage - 1))}
                        disabled={safeCurrentPage === 1}
                        aria-label="Previous reviews page"
                        className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#dfe9e6] bg-white text-[var(--color-deep-ocean)] transition hover:border-[var(--color-ocean)] disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronLeft size={16} />
                      </button>

                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        {paginationItems.map((item, idx) =>
                          item === "ellipsis" ? (
                            <span
                              key={`trip-rev-ellipsis-${idx}`}
                              aria-hidden="true"
                              className="flex size-9 items-center justify-center text-xs font-bold text-[var(--color-muted)] select-none"
                            >
                              ...
                            </span>
                          ) : (
                            <button
                              key={item}
                              type="button"
                              onClick={() => goToPage(item)}
                              aria-current={safeCurrentPage === item ? "page" : undefined}
                              aria-label={`Reviews page ${item}`}
                              className={`flex size-9 shrink-0 items-center justify-center rounded-full px-2 text-xs font-bold transition cursor-pointer ${
                                safeCurrentPage === item
                                  ? "bg-[#182321] text-white"
                                  : "border border-[#dfe9e6] bg-white text-[var(--color-deep-ocean)] hover:border-[var(--color-ocean)]"
                              }`}
                            >
                              {item}
                            </button>
                          ),
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => goToPage(Math.min(totalPages, safeCurrentPage + 1))}
                        disabled={safeCurrentPage === totalPages}
                        aria-label="Next reviews page"
                        className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#dfe9e6] bg-white text-[var(--color-deep-ocean)] transition hover:border-[var(--color-ocean)] disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </nav>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setExpanded((prev) => !prev);
                      setCurrentPage(1);
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#cad4ce] bg-white px-6 py-2.5 text-sm font-bold text-[#182321] transition hover:border-[#182321] hover:bg-[#182321] hover:text-white cursor-pointer"
                  >
                    {expanded ? tReviews("showFewer") : tReviews("seeAll")}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#b4d3ce] bg-[#f7fbfd] p-8 text-center text-[var(--color-muted)]">
              <p className="font-medium">{t("emptyTitle")}</p>
              <p className="mt-1 text-xs text-[var(--color-muted)]">{t("emptyDescription")}</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-10 border-t border-[#dfe9e6] pt-8">
        <AddReviewForm tripId={tripId} />
      </div>
    </section>
  );
}
