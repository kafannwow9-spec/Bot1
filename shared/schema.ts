import { pgTable, text, serial, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Settings for each guild
export const botSettings = pgTable("bot_settings", {
  id: serial("id").primaryKey(),
  guildId: text("guild_id").notNull().unique(),
  antiLink: boolean("anti_link").default(false).notNull(),
  antiNuke: boolean("anti_nuke").default(false).notNull(), // "Room protection"
  antiSwear: boolean("anti_swear").default(false).notNull(),
  prefix: text("prefix").default("!").notNull(),
});

// Custom aliases for commands
export const commandAliases = pgTable("command_aliases", {
  id: serial("id").primaryKey(),
  guildId: text("guild_id").notNull(),
  alias: text("alias").notNull(),
  command: text("command").notNull(), // The original slash command name
});

// Moderation logs
export const moderationLogs = pgTable("moderation_logs", {
  id: serial("id").primaryKey(),
  guildId: text("guild_id").notNull(),
  action: text("action").notNull(), // Ban, Kick, Timeout, Warn, Nick
  targetUser: text("target_user").notNull(), // Username or ID
  targetUserId: text("target_user_id").notNull(), // Store ID for querying
  moderator: text("moderator").notNull(),
  reason: text("reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schemas
export const insertBotSettingsSchema = createInsertSchema(botSettings).omit({ id: true });
export const insertModerationLogSchema = createInsertSchema(moderationLogs).omit({ id: true, createdAt: true });
export const insertCommandAliasSchema = createInsertSchema(commandAliases).omit({ id: true });

// Types
export type BotSettings = typeof botSettings.$inferSelect;
export type InsertBotSettings = z.infer<typeof insertBotSettingsSchema>;
export type ModerationLog = typeof moderationLogs.$inferSelect;
export type InsertModerationLog = z.infer<typeof insertModerationLogSchema>;
export type CommandAlias = typeof commandAliases.$inferSelect;
export type InsertCommandAlias = z.infer<typeof insertCommandAliasSchema>;
