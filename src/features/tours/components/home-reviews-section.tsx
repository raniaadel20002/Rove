"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
  Send,
  Star,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";

import {
  useAllPublicReviewsQuery,
  useSubmitReviewMutation,
} from "@/src/features/reviews/hooks";
import { getPaginationItems } from "@/src/shared/utils/pagination";
import styles from "@/src/features/home/styles/rove-home.module.css";

const HOME_REVIEWS_PER_PAGE = 6;

function getReviewsGridClass(count: number): string {
  if (count === 1) {
    return `${styles.reviews} ${styles.reviewsSingle}`;
  }
  if (count === 2 || count === 4) {
    return `${styles.reviews} ${styles.reviewsTwoCols}`;
  }
  if (count === 5) {
    return `${styles.reviews} ${styles.reviewsFive}`;
  }
  if (count === 6) {
    return `${styles.reviews} ${styles.reviewsEvenCols}`;
  }
  return styles.reviews;
}

function getInitials(firstName?: string | null, lastName?: string | null) {
  const f = (firstName || "").trim().charAt(0).toUpperCase();
  const l = (lastName || "").trim().charAt(0).toUpperCase();
  return f + l || "VG";
}

export function HomeReviewsSection() {
  const locale = useLocale();
  const t = useTranslations("RoveHome.reviews");
  const tForm = useTranslations("TripsPage.single.reviewForm");
  const tModal = useTranslations("TripsPage.bookingModal");
  const { data: reviewsResponse, isLoading } = useAllPublicReviewsQuery();
  const submitReview = useSubmitReviewMutation();

  const reviews = reviewsResponse?.data ?? [];
  const [expanded, setExpanded] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(reviews.length / HOME_REVIEWS_PER_PAGE);
  const safeCurrentPage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1;
  const visibleReviews = expanded
    ? reviews.slice(
        (safeCurrentPage - 1) * HOME_REVIEWS_PER_PAGE,
        safeCurrentPage * HOME_REVIEWS_PER_PAGE,
      )
    : reviews.slice(0, 3);
  const paginationItems = getPaginationItems(safeCurrentPage, totalPages);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen]);

  function handleCancel() {
    if (submitReview.isPending) return;
    setErrorText(null);
    setIsModalOpen(false);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorText(null);

    if (rating < 1) {
      setErrorText(tForm("selectRatingError"));
      return;
    }

    submitReview.mutate(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        comment: comment.trim(),
        rate: rating,
      },
      {
        onSuccess: () => {
          setFirstName("");
          setLastName("");
          setEmail("");
          setComment("");
          setRating(5);
          setIsModalOpen(false);
          toast.success(tForm("success"));
        },
        onError: (err) => {
          setErrorText(
            err instanceof Error ? err.message : tForm("submitError"),
          );
        },
      },
    );
  }

  return (
    <section id="reviews" className={styles.reviewSection}>
      <div className={`${styles.wrap} ${styles.section}`}>
        <div className={styles.reviewTop}>
          <div className={styles.reviewHeading}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              <span>{t("eyebrow")}</span>
            </p>

            <h2>
              {t("titleLine1")}
              <br />
              <em>{t("titleHighlight")}</em>
            </h2>

            <p className={styles.reviewHeadingLead}>{t("subtitle")}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              setErrorText(null);
              setIsModalOpen(true);
            }}
            className={`${styles.btn} ${styles.outline} shrink-0`}
          >
            <MessageSquarePlus size={17} />
            <span>{t("shareButton")}</span>
          </button>
        </div>

        {isLoading && (
          <div className={styles.reviews}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`${styles.review} h-[244px] animate-pulse`}
              />
            ))}
          </div>
        )}

        {!isLoading && visibleReviews.length > 0 && (
          <>
            <div className={getReviewsGridClass(visibleReviews.length)}>
              {visibleReviews.map((review, index) => {
                const fullName =
                  `${review.firstName || ""} ${review.lastName || ""}`.trim() ||
                  t("verifiedGuest");
                const initials = getInitials(review.firstName, review.lastName);
                const avatarVariant =
                  index % 3 === 1
                    ? styles.avatarAlt
                    : index % 3 === 2
                      ? styles.avatarThird
                      : "";
                const formattedDate = review.createdAt
                  ? new Date(review.createdAt).toLocaleDateString(locale, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : null;

                return (
                  <article key={review.id} className={styles.review}>
                    <div
                      className={styles.stars}
                      aria-label={tForm("ratingValue", { rating: review.rate })}
                    >
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={18}
                          className={
                            idx < review.rate
                              ? "fill-[#0f9a74] text-[#0f9a74]"
                              : "fill-[#dfe7e1] text-[#dfe7e1]"
                          }
                        />
                      ))}
                    </div>

                    <blockquote>
                      <p className="line-clamp-6 break-words [overflow-wrap:anywhere]">
                        “{review.comment}”
                      </p>
                    </blockquote>

                    <div className={styles.reviewMeta}>
                      <span
                        aria-hidden="true"
                        className={`${styles.avatar} ${avatarVariant}`}
                      >
                        {initials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <b className="truncate">{fullName}</b>
                        <small className="block truncate">
                          {formattedDate || t("verifiedGuest")}
                        </small>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {reviews.length > 3 && (
              <div className="mt-6 flex flex-col items-center gap-4">
                {expanded && totalPages > 1 && (
                  <nav
                    aria-label="Reviews pagination"
                    className="flex flex-wrap items-center justify-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={safeCurrentPage === 1}
                      aria-label="Previous reviews page"
                      className="grid size-10 shrink-0 place-items-center rounded-full border border-[#cad4ce] bg-white text-[#182321] transition hover:border-[#182321] disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {paginationItems.map((item, idx) =>
                        item === "ellipsis" ? (
                          <span
                            key={`rev-ellipsis-${idx}`}
                            aria-hidden="true"
                            className="grid size-10 place-items-center text-xs font-bold text-[#626d6b] select-none"
                          >
                            ...
                          </span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setCurrentPage(item)}
                            aria-current={safeCurrentPage === item ? "page" : undefined}
                            aria-label={`Reviews page ${item}`}
                            className={`grid size-10 shrink-0 place-items-center rounded-full px-2 text-xs font-bold transition cursor-pointer ${
                              safeCurrentPage === item
                                ? "bg-[#182321] text-white"
                                : "border border-[#cad4ce] bg-white text-[#182321] hover:border-[#182321]"
                            }`}
                          >
                            {item}
                          </button>
                        ),
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={safeCurrentPage === totalPages}
                      aria-label="Next reviews page"
                      className="grid size-10 shrink-0 place-items-center rounded-full border border-[#cad4ce] bg-white text-[#182321] transition hover:border-[#182321] disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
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
                  className={`${styles.btn} ${styles.outline}`}
                >
                  {expanded ? t("showFewer") : t("seeAll")}
                </button>
              </div>
            )}
          </>
        )}

        {!isLoading && reviews.length === 0 && (
          <div className="rounded-[21px] border border-[#e2eae4] bg-white p-10 text-center">
            <p className="font-bold text-[#182321]">{t("empty")}</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("shareButton")}
          onClick={handleCancel}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d2625]/80 p-4 backdrop-blur-[5px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88vh] w-full max-w-[690px] overflow-auto rounded-[24px] bg-white p-[23px] sm:p-[30px] text-[#182321] shadow-[0_25px_90px_rgba(9,38,42,0.35)]"
          >
            <button
              type="button"
              aria-label={tModal("close")}
              onClick={handleCancel}
              disabled={submitReview.isPending}
              className="absolute right-[15px] top-[15px] grid size-[40px] place-items-center rounded-full bg-white text-[#182321] transition hover:bg-[#edf2ec] disabled:opacity-50 cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="mb-5 pr-10">
              <p className={`${styles.eyebrow} !mb-[10px]`}>
                <span className={styles.eyebrowDot} aria-hidden="true" />
                <span>{t("eyebrow")}</span>
              </p>
              <h3 className="text-[32px] sm:text-[38px] font-bold leading-[1.08] tracking-[-0.04em] text-[#182321]">
                {tForm("title")}
              </h3>
              <p className="mt-[13px] text-[15px] text-[#626d6b]">
                {t("subtitle")}
              </p>
            </div>

            {errorText && (
              <div className="mb-4 rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {errorText}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 gap-[15px] sm:grid-cols-2"
            >
              <div className="sm:col-span-2">
                <span className="mb-1.5 block text-[14px] font-bold text-[#182321]">
                  {tForm("ratingLabel")}
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverRating || rating);
                    return (
                      <button
                        key={star}
                        type="button"
                        aria-label={tForm("ratingOption", { rating: star })}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 transition-transform hover:scale-110 cursor-pointer"
                      >
                        <Star
                          size={24}
                          className={
                            active
                              ? "fill-[#0f9a74] text-[#0f9a74]"
                              : "text-[#cad4ce]"
                          }
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-[6px] text-[14px] font-bold text-[#182321]">
                {tForm("firstName")}
                <input
                  id="review-firstName"
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder={tForm("firstNamePlaceholder")}
                  className="w-full min-w-0 rounded-[12px] border border-[#c9d7d0] bg-white p-[13px] text-[15px] font-normal text-[#182321] focus:border-[#0b695d] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-[6px] text-[14px] font-bold text-[#182321]">
                {tForm("lastName")}
                <input
                  id="review-lastName"
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder={tForm("lastNamePlaceholder")}
                  className="w-full min-w-0 rounded-[12px] border border-[#c9d7d0] bg-white p-[13px] text-[15px] font-normal text-[#182321] focus:border-[#0b695d] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-[6px] text-[14px] font-bold text-[#182321] sm:col-span-2">
                {tForm("email")}
                <input
                  id="review-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={tForm("emailPlaceholder")}
                  className="w-full min-w-0 rounded-[12px] border border-[#c9d7d0] bg-white p-[13px] text-[15px] font-normal text-[#182321] focus:border-[#0b695d] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-[6px] text-[14px] font-bold text-[#182321] sm:col-span-2">
                {tForm("review")}
                <textarea
                  id="review-comment"
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={tForm("reviewPlaceholder")}
                  className="min-h-[95px] w-full resize-y rounded-[12px] border border-[#c9d7d0] bg-white p-[13px] text-[15px] font-normal text-[#182321] focus:border-[#0b695d] focus:outline-none"
                />
              </label>

              <div className="mt-1 flex items-center justify-end gap-3 sm:col-span-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={submitReview.isPending}
                  className={`${styles.btn} ${styles.outline}`}
                >
                  {tModal("close")}
                </button>
                <button
                  type="submit"
                  disabled={submitReview.isPending}
                  className={`${styles.btn} ${styles.dark}`}
                >
                  <Send size={15} />
                  <span>
                    {submitReview.isPending ? tForm("submitting") : tForm("submit")}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
