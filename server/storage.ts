import { db } from "./db";
import {
  botSettings,
  moderationLogs,
  commandAliases,
  type BotSettings,
  type InsertBotSettings,
  type InsertModerationLog,
  type ModerationLog,
  type CommandAlias,
  type InsertCommandAlias,
} from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Settings
  getBotSettings(guildId: string): Promise<BotSettings | undefined>;
  updateBotSettings(guildId: string, settings: Partial<InsertBotSettings>): Promise<BotSettings>;
  createBotSettings(settings: InsertBotSettings): Promise<BotSettings>;

  // Logs
  getModerationLogs(guildId: string): Promise<ModerationLog[]>;
  createModerationLog(log: InsertModerationLog): Promise<ModerationLog>;

  // Aliases
  getCommandAliases(guildId: string): Promise<CommandAlias[]>;
  addCommandAlias(alias: InsertCommandAlias): Promise<CommandAlias>;
  deleteCommandAlias(guildId: string, alias: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getBotSettings(guildId: string): Promise<BotSettings | undefined> {
    const [settings] = await db
      .select()
      .from(botSettings)
      .where(eq(botSettings.guildId, guildId));
    return settings;
  }

  async updateBotSettings(
    guildId: string,
    settings: Partial<InsertBotSettings>,
  ): Promise<BotSettings> {
    const existing = await this.getBotSettings(guildId);
    if (!existing) {
      return this.createBotSettings({ ...settings, guildId } as InsertBotSettings);
    }
    const [updated] = await db
      .update(botSettings)
      .set(settings)
      .where(eq(botSettings.guildId, guildId))
      .returning();
    return updated;
  }

  async createBotSettings(settings: InsertBotSettings): Promise<BotSettings> {
    const [created] = await db.insert(botSettings).values(settings).returning();
    return created;
  }

  async getModerationLogs(guildId: string): Promise<ModerationLog[]> {
    return await db
      .select()
      .from(moderationLogs)
      .where(eq(moderationLogs.guildId, guildId))
      .orderBy(desc(moderationLogs.createdAt));
  }

  async getWarningsForUser(guildId: string, userId: string): Promise<ModerationLog[]> {
    return await db
      .select()
      .from(moderationLogs)
      .where(
        sql`${moderationLogs.guildId} = ${guildId} AND ${moderationLogs.targetUserId} = ${userId} AND ${moderationLogs.action} = 'Warn'`
      )
      .orderBy(desc(moderationLogs.createdAt));
  }

  async createModerationLog(log: InsertModerationLog): Promise<ModerationLog> {
    const [created] = await db.insert(moderationLogs).values(log).returning();
    return created;
  }

  async getCommandAliases(guildId: string): Promise<CommandAlias[]> {
    return await db
      .select()
      .from(commandAliases)
      .where(eq(commandAliases.guildId, guildId));
  }

  async addCommandAlias(alias: InsertCommandAlias): Promise<CommandAlias> {
    const [created] = await db.insert(commandAliases).values(alias).returning();
    return created;
  }

  async deleteCommandAlias(guildId: string, alias: string): Promise<void> {
    await db
      .delete(commandAliases)
      .where(sql`${commandAliases.guildId} = ${guildId} AND ${commandAliases.alias} = ${alias}`);
  }
}

export const storage = new DatabaseStorage();
