import type { Metadata } from "next";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { getTranslations } from "next-intl/server";

import { FaqSection } from "@/src/features/faq/components/faq-section";
import {
  HeroSection,
  type PublicHeroImage,
} from "@/src/features/hero/components/hero-section";
import { BlogsSection } from "@/src/features/blogs/components/blogs-section";
import { fetchBlogs } from "@/src/features/blogs/api/get-blogs";
import { HomeGallerySection } from "@/src/features/gallery/components/home-gallery-section";
import { CtaSection } from "@/src/features/cta/components/cta-section";
import { HomeReviewsSection } from "@/src/features/tours/components/home-reviews-section";
import { HomeDestinationsSection } from "@/src/features/destinations/components/home-destinations-section";
import { HomeValueStrip } from "@/src/features/home/components/home-value-strip";
import { HomeExperiencesShowcase } from "@/src/features/home/components/home-experiences-showcase";
import { HomeToursBand } from "@/src/features/home/components/home-tours-band";
import { HomeAboutSection } from "@/src/features/home/components/home-about-section";
import { HomeMotionReveal } from "@/src/features/home/components/home-motion";
import styles from "@/src/features/home/styles/rove-home.module.css";
import { normalizeTrip } from "@/src/features/tours/utils/normalize-trip";
import type { Trip } from "@/src/features/tours/types/trip";
import type { Destination } from "@/src/features/categories/types/destination";
import type { TripType } from "@/src/features/categories/types/trip-type";
import type { GalleryImage, GalleryResponse } from "@/src/features/gallery/types/gallery";
import type { Question } from "@/src/features/faq/api/get-questions";
import { getPublicReviews } from "@/src/features/reviews/api";
import type {
  ApiDestination,
  ApiDestinationsResponse,
} from "@/src/features/destinations/api/get-popular-destinations";
import type { AppLocale } from "@/src/i18n/locales";
import { getApiUrl, getImageUrl, getLanguageHeaders } from "@/src/shared/config/api";
import { createPageMetadata } from "@/src/shared/seo/metadata";
import { WebSiteJsonLd } from "@/src/components/json-ld";

async function getInitialHeroSlides(locale: string): Promise<PublicHeroImage[]> {
  try {
    const response = await fetch(
      getApiUrl("/api/HeroImage/GetAll?PageNumber=1&PageSize=20"),
      {
        headers: {
          Accept: "application/json, text/plain, */*",
          ...getLanguageHeaders(locale),
        },
        cache: "no-store",
      },
    );
    if (!response.ok) return [];
    const body = (await response.json()) as {
      success?: boolean;
      data?: PublicHeroImage[];
    };
    if (!body?.success || !Array.isArray(body.data)) return [];
    return [...body.data].sort((a, b) => a.displayOrder - b.displayOrder);
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Hero" });

  const title =
    locale === "en"
      ? "Hurghada Tours, Desert Safaris & Red Sea Trips"
      : `${t("titlePart1")} ${t("titlePart2")} ${t("titleHighlight")}`;

  return createPageMetadata({
    title,
    description: t("description"),
    path: "/",
    locale,
  });
}

async function getInitialTripTypes(locale: string): Promise<TripType[]> {
  try {
    const response = await fetch(getApiUrl("/api/TripTypes"), {
      headers: getLanguageHeaders(locale),
      cache: "no-store",
    });
    if (!response.ok) return [];
    const json = await response.json();
    if (!json?.success || !Array.isArray(json.data)) return [];
    return json.data.map((tt: TripType) => ({
      ...tt,
      imageUrl: getImageUrl(tt.imageUrl),
    }));
  } catch {
    return [];
  }
}

async function getInitialAllDestinations(locale: string): Promise<Destination[]> {
  try {
    const response = await fetch(getApiUrl("/api/Destinations"), {
      headers: getLanguageHeaders(locale),
      cache: "no-store",
    });
    if (!response.ok) return [];
    const json = await response.json();
    if (!json?.success || !Array.isArray(json.data)) return [];
    return json.data.map((dest: Destination) => ({
      ...dest,
      imageUrl: getImageUrl(dest.imageUrl),
    }));
  } catch {
    return [];
  }
}

async function getInitialHomeTrips(locale: string): Promise<Trip[]> {
  try {
    const response = await fetch(getApiUrl("/api/Trips?PageSize=6&PageNumber=1"), {
      headers: getLanguageHeaders(locale),
      cache: "no-store",
    });
    if (!response.ok) return [];
    const json = await response.json();
    if (!json?.success || !Array.isArray(json.data)) return [];
    return json.data.map(normalizeTrip);
  } catch {
    return [];
  }
}

async function getInitialPopularDestinations(
  locale: string,
): Promise<ApiDestination[]> {
  try {
    const response = await fetch(getApiUrl("/api/Destinations"), {
      headers: getLanguageHeaders(locale),
      cache: "no-store",
    });
    if (!response.ok) return [];
    const result = (await response.json()) as ApiDestinationsResponse;
    if (!result?.success || !Array.isArray(result.data)) return [];
    const allDestinations = result.data.map((destination) => ({
      ...destination,
      imageUrl: getImageUrl(destination.imageUrl),
    }));
    const hurghada = allDestinations.filter((d) => /hurghada/i.test(d.name));
    const otherFeatured = allDestinations.filter(
      (d) => d.isFeatured && !/hurghada/i.test(d.name),
    );
    const nonFeatured = allDestinations.filter((d) => !d.isFeatured);
    return [...hurghada, ...otherFeatured, ...nonFeatured].slice(0, 6);
  } catch {
    return [];
  }
}

async function getInitialGalleryImages(locale: string): Promise<GalleryImage[]> {
  try {
    const response = await fetch(getApiUrl("/api/Gallery/GetAllImages"), {
      headers: getLanguageHeaders(locale),
      cache: "no-store",
    });
    if (!response.ok) return [];
    const result = (await response.json()) as GalleryResponse;
    if (!result?.success || !Array.isArray(result.data)) return [];
    return result.data
      .filter((image) => image.isFeatured === true)
      .map((image) => ({
        ...image,
        isFeatured: true,
        imageUrl: getImageUrl(image.imageUrl),
      }))
      .slice(0, 15);
  } catch {
    return [];
  }
}

async function getInitialQuestions(locale: string): Promise<Question[]> {
  try {
    const response = await fetch(getApiUrl("/api/Questions?PageSize=6"), {
      headers: getLanguageHeaders(locale),
      cache: "no-store",
    });
    if (!response.ok) return [];
    const json = await response.json();
    if (!json?.success || !Array.isArray(json.data)) return [];
    return json.data;
  } catch {
    return [];
  }
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const queryClient = new QueryClient();

  const [initialHeroSlides] = await Promise.all([
    getInitialHeroSlides(locale),
    queryClient.prefetchQuery({
      queryKey: ["tripTypes", locale],
      queryFn: () => getInitialTripTypes(locale),
    }),
    queryClient.prefetchQuery({
      queryKey: ["destinations", locale, "all"],
      queryFn: () => getInitialAllDestinations(locale),
    }),
    queryClient.prefetchQuery({
      queryKey: [
        "trips",
        locale,
        undefined,
        6,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
      ],
      queryFn: () => getInitialHomeTrips(locale),
    }),
    queryClient.prefetchQuery({
      queryKey: ["popular-destinations", locale],
      queryFn: () => getInitialPopularDestinations(locale),
    }),
    queryClient.prefetchQuery({
      queryKey: ["gallery-images", locale, true, 15],
      queryFn: () => getInitialGalleryImages(locale),
    }),
    queryClient.prefetchQuery({
      queryKey: ["blogs", locale, 3, 1],
      queryFn: () =>
        fetchBlogs({ pageSize: 3, pageNumber: 1 }, locale as AppLocale).catch(
          () => [],
        ),
    }),
    queryClient.prefetchQuery({
      queryKey: ["questions", locale, 6, undefined],
      queryFn: () => getInitialQuestions(locale),
    }),
    queryClient.prefetchQuery({
      queryKey: ["public", "reviews-project", { pageNumber: 1, pageSize: 50 }],
      queryFn: () => getPublicReviews({ pageNumber: 1, pageSize: 50 }),
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <WebSiteJsonLd locale={locale} />
      <div className={styles.roveRoot}>
        {/* Exact ROVE V3 Section Order */}
        <HeroSection initialSlides={initialHeroSlides} />
        <HomeValueStrip />
        <HomeExperiencesShowcase />
        <HomeMotionReveal>
          <HomeDestinationsSection />
        </HomeMotionReveal>
        <HomeMotionReveal>
          <HomeToursBand />
        </HomeMotionReveal>

        <HomeMotionReveal>
          <BlogsSection />
        </HomeMotionReveal>

        <HomeMotionReveal>
          <HomeAboutSection />
        </HomeMotionReveal>

        <HomeMotionReveal>
          <HomeGallerySection />
        </HomeMotionReveal>

        <HomeMotionReveal>
          <HomeReviewsSection />
        </HomeMotionReveal>
        <HomeMotionReveal>
          <FaqSection />
        </HomeMotionReveal>

        {/* Exact ROVE V3 Final CTA */}
        <HomeMotionReveal>
          <CtaSection />
        </HomeMotionReveal>
      </div>
    </HydrationBoundary>
  );
}
