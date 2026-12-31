import type { Metadata } from "next";
import { HydrationBoundary, QueryClient, dehydrate } from "@tanstack/react-query";
import { getTranslations } from "next-intl/server";

import { FaqPageJsonLd } from "@/src/components/json-ld";
import type { Question } from "@/src/features/faq/api/get-questions";
import { FaqPage } from "@/src/features/faq/components/faq-page";
import { getApiUrl, getLanguageHeaders } from "@/src/shared/config/api";
import { createPageMetadata } from "@/src/shared/seo/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "FaqPage.hero" });

  return createPageMetadata({
    title: t("title"),
    description: t("subtitle"),
    path: "/faq",
    locale,
  });
}

async function getServerFaqs(locale: string): Promise<Question[] | null> {
  try {
    const response = await fetch(getApiUrl("/api/Questions?PageSize=50"), {
      headers: getLanguageHeaders(locale),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const json = await response.json();
    if (!json?.success || !Array.isArray(json.data)) return null;
    return json.data.filter(
      (item: { text?: string; answer?: string }) =>
        typeof item?.text === "string" && typeof item?.answer === "string",
    );
  } catch {
    return null;
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const serverQuestions = await getServerFaqs(locale);
  const queryClient = new QueryClient();

  if (serverQuestions !== null) {
    queryClient.setQueryData(
      ["questions", locale, 50, undefined],
      serverQuestions,
    );
  }

  const faqItems = (serverQuestions ?? []).map((item) => ({
    question: item.text,
    answer: item.answer,
  }));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <FaqPageJsonLd items={faqItems} />
      <FaqPage />
    </HydrationBoundary>
  );
}
