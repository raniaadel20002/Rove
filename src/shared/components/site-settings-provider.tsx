"use client";

import { useQuery } from "@tanstack/react-query";
import { createContext, useContext, type ReactNode } from "react";

import { getApiUrl } from "@/src/shared/config/api";
import {
  getSiteSetting,
  parsePublicSiteSettingsResponse,
  type SiteSettings,
} from "@/src/shared/config/site-settings";

const SiteSettingsContext = createContext<SiteSettings | null>(null);

export const PUBLIC_SITE_SETTINGS_QUERY_KEY = ["public", "site-settings"] as const;

async function fetchLivePublicSiteSettings(): Promise<SiteSettings> {
  const headers = { Accept: "application/json, text/plain, */*" };
  const response = await fetch(
    getApiUrl("/api/Settings/GetAll?PageNumber=1&PageSize=100"),
    { cache: "no-store", headers },
  );

  if (!response.ok) {
    throw new Error("Unable to refresh public site settings.");
  }

  return parsePublicSiteSettingsResponse(await response.json());
}

export function SiteSettingsProvider({
  children,
  settings,
}: {
  children: ReactNode;
  settings: SiteSettings | null;
}) {
  const { data } = useQuery({
    queryKey: PUBLIC_SITE_SETTINGS_QUERY_KEY,
    queryFn: fetchLivePublicSiteSettings,
    initialData: settings ?? undefined,
    initialDataUpdatedAt: 0,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    retry: 1,
  });

  return (
    <SiteSettingsContext.Provider value={data ?? settings}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

export function useSiteSetting(key: string) {
  return getSiteSetting(useSiteSettings(), key);
}
