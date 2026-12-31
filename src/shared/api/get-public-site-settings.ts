import { cache } from "react";

import { getApiUrl } from "@/src/shared/config/api";
import {
  parsePublicSiteSettingsResponse,
  type SiteSettings,
} from "@/src/shared/config/site-settings";

export type PublicSiteSettingsResult =
  | { status: "available"; settings: SiteSettings }
  | { status: "unavailable"; settings: null; error: string };

async function fetchSettingsEndpoint(path: string) {
  const response = await fetch(getApiUrl(path), {
    cache: "no-store",
    headers: {
      Accept: "application/json, text/plain, */*",
    },
  });
  const text = await response.text();
  let body: unknown;

  try {
    body = text ? (JSON.parse(text) as unknown) : null;
  } catch {
    throw new Error("Public settings endpoint returned invalid JSON.");
  }

  return { response, body };
}

function getErrorMessage(body: unknown, fallback: string) {
  if (typeof body === "object" && body !== null) {
    const record = body as Record<string, unknown>;
    const detail = record.detail ?? record.message ?? record.title;

    if (typeof detail === "string" && detail.trim()) {
      return detail;
    }
  }

  return fallback;
}

async function requestPublicSiteSettings() {
  let { response, body } = await fetchSettingsEndpoint("/api/Settings/GetPublic");

  // Fallback to GetAll when GetPublic is not yet deployed (404)
  if (response.status === 404) {
    ({ response, body } = await fetchSettingsEndpoint(
      "/api/Settings/GetAll?PageNumber=1&PageSize=100",
    ));
  }

  if (!response.ok) {
    throw new Error(
      getErrorMessage(body, "Unable to load public site settings."),
    );
  }

  return parsePublicSiteSettingsResponse(body);
}

export const loadPublicSiteSettings = cache(
  async (): Promise<PublicSiteSettingsResult> => {
    try {
      return {
        status: "available",
        settings: await requestPublicSiteSettings(),
      };
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to load public site settings.";
      console.warn("Public site settings are unavailable:", message);

      return {
        status: "unavailable",
        settings: null,
        error: message,
      };
    }
  },
);
