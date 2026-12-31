"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllPublicReviews, getPublicReviews, submitReview } from "./api";
import type { SubmitReviewFormValues } from "./types";

const reviewsQueryKey = ["public", "reviews-project"] as const;

export function usePublicReviewsQuery(
  params: {
    pageNumber: number;
    pageSize: number;
  },
  enabled: boolean = true,
) {
  return useQuery({
    queryKey: [...reviewsQueryKey, params],
    queryFn: () => getPublicReviews(params),
    enabled,
    retry: 1,
    staleTime: 60000, // 1 minute
  });
}

export function useAllPublicReviewsQuery(enabled: boolean = true) {
  return useQuery({
    queryKey: [...reviewsQueryKey, "all"],
    queryFn: () => getAllPublicReviews(),
    enabled,
    retry: 1,
    staleTime: 60000,
  });
}

export function useSubmitReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: SubmitReviewFormValues) => submitReview(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewsQueryKey });
    },
  });
}
