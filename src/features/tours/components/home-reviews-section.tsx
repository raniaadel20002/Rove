"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MessageSquarePlus, Send, Star, X } from "lucide-react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";

import {
  usePublicReviewsQuery,
  useSubmitReviewMutation,
} from "@/src/features/reviews/hooks";
import styles from "@/src/features/home/styles/rove-home.module.css";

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
  const { data: reviewsResponse, isLoading } = usePublicReviewsQuery({
    pageNumber: 1,
    pageSize: 50,
  });
  const submitReview = useSubmitReviewMutation();

  const reviews = reviewsResponse?.data ?? [];
  const [expanded, setExpanded] = useState(false);
  const visibleReviews = expanded ? reviews : reviews.slice(0, 3);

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
            <div className={styles.reviews}>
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

                    <blockquote>“{review.comment}”</blockquote>

                    <div className={styles.reviewMeta}>
                      <span
                        aria-hidden="true"
                        className={`${styles.avatar} ${avatarVariant}`}
                      >
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <b className="truncate">{fullName}</b>
                        <small className="truncate block">
                          {formattedDate || t("verifiedGuest")}
                        </small>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {reviews.length > 3 && (
              <div className="mt-[22px] flex justify-center">
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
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
