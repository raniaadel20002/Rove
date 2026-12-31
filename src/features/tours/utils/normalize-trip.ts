import type { Trip } from "@/src/features/tours/types/trip";
import { getImageUrl } from "@/src/shared/config/api";

/**
 * Normalizes a Trip payload from the backend by preserving its destination
 * data and converting relative image paths to absolute URLs.
 */
export function normalizeTrip(trip: Trip): Trip {
  const destId = trip.destinationInfo?.id;
  const resolvedName =
    trip.destinationInfo?.name ||
    trip.destination ||
    "";

  return {
    ...trip,
    destinationInfo: {
      ...trip.destinationInfo,
      id: destId ?? 0,
      name: resolvedName,
      imageUrl: trip.destinationInfo?.imageUrl ?? "",
      isFeatured: trip.destinationInfo?.isFeatured ?? false,
    },
    images: (trip.images || []).map((img) => ({
      ...img,
      imageUrl: getImageUrl(img.imageUrl),
    })),
  };
}
