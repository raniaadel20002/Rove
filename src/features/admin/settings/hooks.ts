"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { useAdminMutation } from "@/src/features/admin/use-admin-mutation";
import { PUBLIC_SITE_SETTINGS_QUERY_KEY } from "@/src/shared/components/site-settings-provider";
import {
  getSettingById,
  getSettings,
  updateSetting,
} from "./api";
import type { UpdateSettingValues } from "./types";

const settingsQueryKey = ["admin", "settings"] as const;

export function useSettingsQuery() {
  return useQuery({
    queryKey: settingsQueryKey,
    queryFn: getSettings,
  });
}

export function useSettingQuery(id: string | null) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: [...settingsQueryKey, "id", id],
    queryFn: () => {
      if (!id) {
        throw new Error("A setting ID is required.");
      }

      return getSettingById(id);
    },
  });
}

export function useUpdateSettingMutation() {
  const queryClient = useQueryClient();

  return useAdminMutation(
    async (values: UpdateSettingValues) => {
      const result = await updateSetting(values);
      await queryClient.invalidateQueries({
        queryKey: PUBLIC_SITE_SETTINGS_QUERY_KEY,
      });
      return result;
    },
    {
      queryKey: settingsQueryKey,
      successMessage: "Setting updated.",
      errorMessage: "Unable to update setting.",
    },
  );
}
