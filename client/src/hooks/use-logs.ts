import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useLogs(guildId: string) {
  return useQuery({
    queryKey: [api.logs.list.path, guildId],
    queryFn: async () => {
      const url = buildUrl(api.logs.list.path, { guildId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch logs");
      return api.logs.list.responses[200].parse(await res.json());
    },
  });
}
