import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertBotSettings } from "@shared/schema";

export function useSettings(guildId: string) {
  const queryClient = useQueryClient();
  const queryKey = [api.settings.get.path, guildId];

  const settings = useQuery({
    queryKey,
    queryFn: async () => {
      const url = buildUrl(api.settings.get.path, { guildId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) {
        if (res.status === 404) return null; // Handle not found gracefully
        throw new Error("Failed to fetch settings");
      }
      return api.settings.get.responses[200].parse(await res.json());
    },
  });

  const updateSettings = useMutation({
    mutationFn: async (updates: Partial<InsertBotSettings>) => {
      const url = buildUrl(api.settings.update.path, { guildId });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update settings");
      return api.settings.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return { settings, updateSettings };
}
