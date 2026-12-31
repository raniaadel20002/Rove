import { useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";

import { getApiUrl, getLanguageHeaders } from "@/src/shared/config/api";
import type { AppLocale } from "@/src/i18n/locales";

export interface Review {
  id: number;
  comment: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  rate: number;
  createdAt: string;
  tripName: string;
  description: string;
  markerID: string;
  destination: string;
  tripTypeName: string;
  adultPrice: number;
  childPrice: number;
  currencyName: string;
}

interface ReviewsResponse {
  success: boolean;
  message: string;
  data: Review[];
}

const REVIEWS_PAGE_SIZE = 50;
const MAX_REVIEW_PAGES = 20;

async function fetchTripReviews(
  tripId: number,
  locale: AppLocale,
): Promise<Review[]> {
  const allReviews: Review[] = [];
  const seenIds = new Set<number>();

  for (let pageNumber = 1; pageNumber <= MAX_REVIEW_PAGES; pageNumber += 1) {
    const params = new URLSearchParams({
      TripId: String(tripId),
      PageNumber: String(pageNumber),
      PageSize: String(REVIEWS_PAGE_SIZE),
    });

    const response = await fetch(getApiUrl(`/api/Reviews?${params}`), {
      headers: {
        Accept: "application/json, text/plain, */*",
        ...getLanguageHeaders(locale),
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch reviews");
    }

    const json: ReviewsResponse = await response.json();

    if (!json.success) {
      throw new Error(json.message || "Failed to load reviews");
    }

    const page = json.data || [];
    for (const review of page) {
      if (!seenIds.has(review.id)) {
        seenIds.add(review.id);
        allReviews.push(review);
      }
    }

    if (page.length < REVIEWS_PAGE_SIZE) {
      break;
    }
  }

  return allReviews;
}

export function useTripReviewsQuery(tripId: number) {
  const locale = useLocale() as AppLocale;

  return useQuery({
    queryKey: ["reviews", "trip", locale, tripId],
    queryFn: () => fetchTripReviews(tripId, locale),
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: !!tripId,
  });
}

async function fetchAllReviews(locale: AppLocale): Promise<Review[]> {
  const response = await fetch(getApiUrl("/api/Reviews"), {
    headers: {
      Accept: "application/json, text/plain, */*",
      ...getLanguageHeaders(locale),
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch reviews");
  }

  const json: ReviewsResponse = await response.json();

  if (!json.success) {
    throw new Error(json.message || "Failed to load reviews");
  }

  return json.data || [];
}

export function useAllReviewsQuery() {
  const locale = useLocale() as AppLocale;

  return useQuery({
    queryKey: ["reviews", "all", locale],
    queryFn: () => fetchAllReviews(locale),
    staleTime: 1000 * 60 * 5,
  });
}
