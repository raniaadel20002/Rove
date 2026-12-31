import { useQuery, keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";

import type { Trip, TripsResponse } from "@/src/features/tours/types/trip";
import { normalizeTrip } from "@/src/features/tours/utils/normalize-trip";
import { getApiUrl, getLanguageHeaders } from "@/src/shared/config/api";
import type { AppLocale } from "@/src/i18n/locales";

export interface UseTripsQueryOptions {
  typeId?: number;
  pageSize?: number;
  pageNumber?: number;
  minPrice?: number;
  maxPrice?: number;
  destinationId?: number;
  searchItem?: string;
}

export async function fetchTrips({
  options,
  locale,
}: {
  options: UseTripsQueryOptions;
  locale: AppLocale;
}): Promise<Trip[]> {
  const {
    typeId,
    pageSize = 6,
    pageNumber = 1,
    minPrice,
    maxPrice,
    destinationId,
    searchItem,
  } = options;
  const params = new URLSearchParams({
    PageSize: pageSize.toString(),
    PageNumber: pageNumber.toString(),
  });

  if (typeId) params.append("TypeId", typeId.toString());
  if (minPrice !== undefined) params.append("MinPrice", minPrice.toString());
  if (maxPrice !== undefined) params.append("MaxPrice", maxPrice.toString());
  if (destinationId) params.append("DestinationId", destinationId.toString());
  if (searchItem) params.append("SearchItem", searchItem);

  const response = await fetch(getApiUrl(`/api/Trips?${params}`), {
    headers: getLanguageHeaders(locale),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch trips");
  }

  const json: TripsResponse = await response.json();

  if (!json.success) {
    throw new Error(json.message || "Failed to load trips");
  }

  // Prepend base URL to all image URLs and fill in destination name fallback if backend returns null
  return json.data.map(normalizeTrip);
}

export function useTripsInfiniteQuery(options: UseTripsQueryOptions = {}) {
  const locale = useLocale() as AppLocale;

  return useInfiniteQuery({
    queryKey: [
      "trips",
      "infinite",
      locale,
      options.typeId,
      options.minPrice,
      options.maxPrice,
      options.destinationId,
      options.searchItem,
    ],
    queryFn: ({ pageParam = 1 }) => fetchTrips({ options: { ...options, pageNumber: pageParam, pageSize: 6 }, locale }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.length === 6 ? allPages.length + 1 : undefined;
    },
  });
}

const ALL_TRIPS_PAGE_SIZE = 50;
const MAX_ALL_TRIPS_PAGES = 40;

export async function fetchAllTrips({
  options,
  locale,
}: {
  options: Omit<UseTripsQueryOptions, "pageNumber" | "pageSize">;
  locale: AppLocale;
}): Promise<Trip[]> {
  const allTrips: Trip[] = [];
  const seenIds = new Set<number>();

  for (let pageNumber = 1; pageNumber <= MAX_ALL_TRIPS_PAGES; pageNumber += 1) {
    const page = await fetchTrips({
      options: {
        ...options,
        pageNumber,
        pageSize: ALL_TRIPS_PAGE_SIZE,
      },
      locale,
    });

    for (const trip of page) {
      if (!seenIds.has(trip.id)) {
        seenIds.add(trip.id);
        allTrips.push(trip);
      }
    }

    if (page.length < ALL_TRIPS_PAGE_SIZE) {
      break;
    }
  }

  return allTrips;
}

export function useAllTripsQuery(
  options: Omit<UseTripsQueryOptions, "pageNumber" | "pageSize"> = {},
) {
  const locale = useLocale() as AppLocale;

  return useQuery({
    queryKey: [
      "trips",
      "all",
      locale,
      options.typeId,
      options.minPrice,
      options.maxPrice,
      options.destinationId,
      options.searchItem,
    ],
    queryFn: () => fetchAllTrips({ options, locale }),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });
}

export function useTripsQuery(options: UseTripsQueryOptions = {}) {
  const locale = useLocale() as AppLocale;

  return useQuery({
    queryKey: [
      "trips",
      locale,
      options.typeId,
      options.pageSize,
      options.pageNumber,
      options.minPrice,
      options.maxPrice,
      options.destinationId,
      options.searchItem,
    ],
    queryFn: () => fetchTrips({ options, locale }),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
