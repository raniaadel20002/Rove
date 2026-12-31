import { API_BASE_URL } from "@/src/shared/config/api";
import type {
  ApiResponse,
  ReviewProjectPublic,
  SubmitReviewFormValues,
} from "./types";

function getJsonHeaders() {
  return {
    Accept: "application/json, text/plain, */*",
    "Content-Type": "application/json",
  };
}

export async function getPublicReviews(params: {
  pageNumber: number;
  pageSize: number;
}) {
  try {
    const searchParams = new URLSearchParams();
    searchParams.set("pageNumber", String(params.pageNumber));
    searchParams.set("pageSize", String(params.pageSize));

    const url = `${API_BASE_URL}api/ReviewsProject?${searchParams}`;
    
    const response = await fetch(url, {
      headers: getJsonHeaders(),
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error('Failed to fetch reviews:', response.status, response.statusText);
      return { success: false, message: null, data: [] };
    }

    const data = await response.json();
    return data as ApiResponse<ReviewProjectPublic[]>;
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return { success: false, message: null, data: [] };
  }
}

const PUBLIC_REVIEWS_PAGE_SIZE = 50;
const MAX_PUBLIC_REVIEW_PAGES = 20;

export async function getAllPublicReviews(): Promise<
  ApiResponse<ReviewProjectPublic[]>
> {
  const allReviews: ReviewProjectPublic[] = [];
  const seenIds = new Set<number>();

  for (let pageNumber = 1; pageNumber <= MAX_PUBLIC_REVIEW_PAGES; pageNumber += 1) {
    const response = await getPublicReviews({
      pageNumber,
      pageSize: PUBLIC_REVIEWS_PAGE_SIZE,
    });

    if (!response.success) {
      if (pageNumber === 1) {
        return response;
      }
      break;
    }

    const page = response.data || [];
    for (const review of page) {
      if (!seenIds.has(review.id)) {
        seenIds.add(review.id);
        allReviews.push(review);
      }
    }

    if (page.length < PUBLIC_REVIEWS_PAGE_SIZE) {
      break;
    }
  }

  return {
    success: true,
    message: null,
    data: allReviews,
  };
}

export async function submitReview(values: SubmitReviewFormValues) {
  try {
    const url = `${API_BASE_URL}api/ReviewsProject`;
    
    const response = await fetch(url, {
      method: "POST",
      headers: getJsonHeaders(),
      body: JSON.stringify({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phone: "01200000000", // Dummy phone number in proper format
        comment: values.comment.trim(),
        rate: values.rate,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Failed to submit review:', response.status, errorText);
      throw new Error("Failed to submit review");
    }

    const data = await response.json();
    return data as ApiResponse<ReviewProjectPublic>;
  } catch (error) {
    console.error('Error submitting review:', error);
    throw error;
  }
}
