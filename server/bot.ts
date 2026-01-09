import { Client, GatewayIntentBits, Events, REST, Routes, SlashCommandBuilder, PermissionFlagsBits, type Interaction } from "discord.js";
import { storage } from "./storage";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

const commands = [
  new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a user")
    .addUserOption(option => option.setName("user").setDescription("The user to ban").setRequired(true))
    .addStringOption(option => option.setName("reason").setDescription("Reason for ban"))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  new SlashCommandBuilder()
    .setName("kick")
    .setDescription("Kick a user")
    .addUserOption(option => option.setName("user").setDescription("The user to kick").setRequired(true))
    .addStringOption(option => option.setName("reason").setDescription("Reason for kick"))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
  new SlashCommandBuilder()
    .setName("timeout")
    .setDescription("Timeout a user")
    .addUserOption(option => option.setName("user").setDescription("The user to timeout").setRequired(true))
    .addIntegerOption(option => option.setName("duration").setDescription("Duration in minutes").setRequired(true))
    .addStringOption(option => option.setName("reason").setDescription("Reason for timeout"))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Warn a user")
    .addUserOption(option => option.setName("user").setDescription("The user to warn").setRequired(true))
    .addStringOption(option => option.setName("reason").setDescription("Reason for warning").setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  new SlashCommandBuilder()
    .setName("nick")
    .setDescription("Change a user's nickname")
    .addUserOption(option => option.setName("user").setDescription("The user").setRequired(true))
    .addStringOption(option => option.setName("nickname").setDescription("The new nickname").setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames),
];

const badWords = ["badword1", "badword2", "idiot", "stupid"]; // Add more as needed

export async function startBot() {
  if (!process.env.DISCORD_TOKEN) {
    console.log("DISCORD_TOKEN not found, bot will not start.");
    return;
  }

  try {
    const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

    client.on(Events.ClientReady, async () => {
      console.log(`Logged in as ${client.user?.tag}!`);
      
      if (process.env.DISCORD_CLIENT_ID) {
        try {
          console.log("Started refreshing application (/) commands.");
          await rest.put(Routes.applicationCommands(process.env.DISCORD_CLIENT_ID), {
            body: commands,
          });
          console.log("Successfully reloaded application (/) commands.");
        } catch (error) {
          console.error(error);
        }
      }
    });

    client.on(Events.InteractionCreate, async (interaction) => {
      if (!interaction.isChatInputCommand()) return;

      const { commandName, guildId, user } = interaction;
      if (!guildId) return;

      try {
        if (commandName === "ban") {
          const target = interaction.options.getUser("user");
          const reason = interaction.options.getString("reason") || "No reason provided";
          const member = await interaction.guild?.members.fetch(target?.id!);
          
          if (member?.bannable) {
            await member.ban({ reason });
            await storage.createModerationLog({
              guildId,
              action: "Ban",
              targetUser: target?.tag || "Unknown",
              moderator: user.tag,
              reason,
            });
            await interaction.reply(`Banned ${target?.tag} for: ${reason}`);
          } else {
            await interaction.reply({ content: "I cannot ban this user.", ephemeral: true });
          }
        } else if (commandName === "kick") {
          const target = interaction.options.getUser("user");
          const reason = interaction.options.getString("reason") || "No reason provided";
          const member = await interaction.guild?.members.fetch(target?.id!);

          if (member?.kickable) {
            await member.kick(reason);
            await storage.createModerationLog({
              guildId,
              action: "Kick",
              targetUser: target?.tag || "Unknown",
              moderator: user.tag,
              reason,
            });
            await interaction.reply(`Kicked ${target?.tag} for: ${reason}`);
          } else {
            await interaction.reply({ content: "I cannot kick this user.", ephemeral: true });
          }
        } else if (commandName === "timeout") {
          const target = interaction.options.getUser("user");
          const duration = interaction.options.getInteger("duration") || 60;
          const reason = interaction.options.getString("reason") || "No reason provided";
          const member = await interaction.guild?.members.fetch(target?.id!);

          if (member?.moderatable) {
            await member.timeout(duration * 60 * 1000, reason);
             await storage.createModerationLog({
              guildId,
              action: "Timeout",
              targetUser: target?.tag || "Unknown",
              moderator: user.tag,
              reason: `${reason} (${duration}m)`,
            });
            await interaction.reply(`Timed out ${target?.tag} for ${duration} minutes.`);
          } else {
            await interaction.reply({ content: "I cannot timeout this user.", ephemeral: true });
          }
        } else if (commandName === "warn") {
           const target = interaction.options.getUser("user");
           const reason = interaction.options.getString("reason")!;
           
           await storage.createModerationLog({
              guildId,
              action: "Warn",
              targetUser: target?.tag || "Unknown",
              moderator: user.tag,
              reason,
            });
            // DM the user ideally, but replying in chat for now
           await interaction.reply(`Warned ${target?.tag} for: ${reason}`);
        } else if (commandName === "nick") {
          const target = interaction.options.getUser("user");
          const nickname = interaction.options.getString("nickname")!;
          const member = await interaction.guild?.members.fetch(target?.id!);

          if (member?.manageable) {
            await member.setNickname(nickname);
             await storage.createModerationLog({
              guildId,
              action: "Nick",
              targetUser: target?.tag || "Unknown",
              moderator: user.tag,
              reason: `Changed nickname to ${nickname}`,
            });
            await interaction.reply(`Changed nickname for ${target?.tag} to ${nickname}`);
          } else {
            await interaction.reply({ content: "I cannot change this user's nickname.", ephemeral: true });
          }
        }
      } catch (error) {
        console.error(error);
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: 'There was an error executing this command!', ephemeral: true });
        } else {
            await interaction.reply({ content: 'There was an error executing this command!', ephemeral: true });
        }
      }
    });

    client.on(Events.MessageCreate, async (message) => {
      if (message.author.bot || !message.guildId) return;

      const settings = await storage.getBotSettings(message.guildId);
      if (!settings) return;

      // Anti-Link
      if (settings.antiLink) {
        if (message.content.includes("http://") || message.content.includes("https://")) {
          if (message.member?.permissions.has(PermissionFlagsBits.Administrator)) return; // Ignore admins
          
          await message.delete();
          await message.channel.send(`${message.author}, links are not allowed here!`);
          await storage.createModerationLog({
              guildId: message.guildId,
              action: "Auto-Mod",
              targetUser: message.author.tag,
              moderator: "Bot",
              reason: "Anti-Link: Posted a link",
            });
        }
      }

      // Anti-Swear
      if (settings.antiSwear) {
        if (badWords.some(word => message.content.toLowerCase().includes(word))) {
           if (message.member?.permissions.has(PermissionFlagsBits.Administrator)) return;

           await message.delete();
           await message.channel.send(`${message.author}, watch your language!`);
            await storage.createModerationLog({
              guildId: message.guildId,
              action: "Auto-Mod",
              targetUser: message.author.tag,
              moderator: "Bot",
              reason: "Anti-Swear: Used bad word",
            });
        }
      }
    });
    
    // Anti-Nuke (Room Protection) - simplified as Channel Delete listener
    client.on(Events.ChannelDelete, async (channel) => {
       if (channel.isDMBased()) return;
       const guildId = channel.guild.id;
       const settings = await storage.getBotSettings(guildId);
       
       if (settings?.antiNuke) {
         // In a real anti-nuke, we would check audit logs to see WHO deleted it and ban them if not whitelisted
         // For now, we'll just log it.
         // Fetch audit logs
         try {
            const auditLogs = await channel.guild.fetchAuditLogs({
                type: 12, // CHANNEL_DELETE
                limit: 1,
            });
            const entry = auditLogs.entries.first();
            if (entry) {
                const executor = entry.executor;
                await storage.createModerationLog({
                    guildId,
                    action: "Anti-Nuke",
                    targetUser: executor?.tag || "Unknown",
                    moderator: "Bot",
                    reason: `Channel ${channel.name} was deleted.`,
                });
                // TODO: Logic to ban executor if not admin/whitelisted
            }
         } catch (e) {
             console.error("Failed to fetch audit logs for anti-nuke", e);
         }
       }
    });

    await client.login(process.env.DISCORD_TOKEN);
  } catch (error) {
    console.error("Failed to start bot:", error);
  }
}
