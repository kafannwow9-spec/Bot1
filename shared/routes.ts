import { z } from "zod";
import { insertBotSettingsSchema, moderationLogs, botSettings } from "./schema";

export const api = {
  settings: {
    get: {
      method: "GET" as const,
      path: "/api/settings/:guildId",
      responses: {
        200: z.custom<typeof botSettings.$inferSelect>(),
        404: z.object({ message: z.string() }),
      },
    },
    update: {
      method: "POST" as const,
      path: "/api/settings/:guildId",
      input: insertBotSettingsSchema.partial(),
      responses: {
        200: z.custom<typeof botSettings.$inferSelect>(),
      },
    },
  },
  logs: {
    list: {
      method: "GET" as const,
      path: "/api/logs/:guildId",
      responses: {
        200: z.array(z.custom<typeof moderationLogs.$inferSelect>()),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
