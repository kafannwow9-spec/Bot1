import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { startBot } from "./bot";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  // Start the Discord Bot
  startBot();

  app.get(api.settings.get.path, async (req, res) => {
    const settings = await storage.getBotSettings(req.params.guildId);
    if (!settings) {
       // Return default settings if none exist
       return res.json({
           guildId: req.params.guildId,
           antiLink: false,
           antiNuke: false,
           antiSwear: false
       });
    }
    res.json(settings);
  });

  app.post(api.settings.update.path, async (req, res) => {
    const settings = await storage.updateBotSettings(
      req.params.guildId,
      req.body,
    );
    res.json(settings);
  });

  app.get(api.logs.list.path, async (req, res) => {
    const logs = await storage.getModerationLogs(req.params.guildId);
    res.json(logs);
  });

  return httpServer;
}
