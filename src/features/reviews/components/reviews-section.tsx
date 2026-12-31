"use client";

import { Plus, Star } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { usePublicReviewsQuery } from "../hooks";
import { SubmitReviewDialog } from "./submit-review-dialog";
import { useTranslations } from "next-intl";
import { useSiteSetting } from "@/src/shared/components/site-settings-provider";

const emptySubscribe = () => () => {};

export function ReviewsSection() {
  const t = useTranslations("Reviews");
  const brandName = useSiteSetting("site.brand.name") || "ROVE Egypt";
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const reviewsQuery = usePublicReviewsQuery(
    {
      pageNumber: 1,
      pageSize: 3,
    },
    mounted, // Only enable query when mounted
  );

  const reviews = reviewsQuery.data?.data ?? [];

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  if (!mounted) {
    return (
      <section className="section reviews" id="reviews">
        <div className="wrap">
          <div className="heading">
            <div>
              <div className="eyebrow">{t("eyebrow")}</div>
              <h2>{t("title")}</h2>
              <p className="sub">{t("subtitle")}</p>
            </div>
            <button className="btn gold">
              <Plus />
              <span>{t("shareButton")}</span>
            </button>
          </div>
          <div className="reviewgrid">
            {[1, 2, 3].map((i) => (
              <article key={i} className="review">
                <div className="quote">&ldquo;</div>
                <h3>&nbsp;</h3>
                <p>&nbsp;</p>
                <small>&nbsp;</small>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="section reviews" id="reviews">
        <div className="wrap">
          <div className="heading">
            <div>
              <div className="eyebrow">{t("eyebrow")}</div>
              <h2>{t("title")}</h2>
              <p className="sub">{t("subtitle")}</p>
            </div>
            <button onClick={() => setIsDialogOpen(true)} className="btn gold">
              <Plus />
              <span>{t("shareButton")}</span>
            </button>
          </div>
          <div className="reviewgrid">
            {reviewsQuery.isLoading ? (
              <>
                {[1, 2, 3].map((i) => (
                  <article key={i} className="review">
                    <div className="quote">&ldquo;</div>
                    <h3>&nbsp;</h3>
                    <p>&nbsp;</p>
                    <small>&nbsp;</small>
                  </article>
                ))}
              </>
            ) : reviews.length > 0 ? (
              <>
                {reviews.map((review) => (
                  <article key={review.id} className="review">
                    <div className="quote">&ldquo;</div>
                    <div style={{ marginBottom: "12px", display: "flex", alignItems: "center", gap: "4px" }}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          style={{
                            width: "16px",
                            height: "16px",
                            fill: i < review.rate ? "#facc15" : "#e5e7eb",
                            color: i < review.rate ? "#facc15" : "#e5e7eb",
                          }}
                        />
                      ))}
                    </div>
                    <h3>
                      {review.firstName} {review.lastName}
                    </h3>
                    <p>{review.comment}</p>
                    <small>{formatDate(review.createdAt)}</small>
                  </article>
                ))}
              </>
            ) : (
              <article className="review">
                <div className="quote">&ldquo;</div>
                <h3>Be the first</h3>
                <p>
                  Share your experience with {brandName} and help future
                  travellers discover their perfect adventure.
                </p>
                <small>Your story matters</small>
              </article>
            )}
          </div>
        </div>
      </section>

      {mounted && (
        <SubmitReviewDialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </>
  );
}
