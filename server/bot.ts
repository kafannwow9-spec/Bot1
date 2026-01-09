import { Client, GatewayIntentBits, Events, REST, Routes, SlashCommandBuilder, PermissionFlagsBits, type Interaction, Message, EmbedBuilder } from "discord.js";
import { storage } from "./storage";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

const TIMEOUT_EMOJI = "<:1000069623:1459307922252103764>";

const moderationCommands = [
  { name: "ban", description: "Ban a user" },
  { name: "kick", description: "Kick a user" },
  { name: "timeout", description: "Timeout a user" },
  { name: "warn", description: "Warn a user" },
  { name: "nick", description: "Change a user's nickname" },
];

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
    .addStringOption(option => option.setName("duration").setDescription("Duration (e.g. 1d, 1h, 30m)").setRequired(true))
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
  new SlashCommandBuilder()
    .setName("alias")
    .setDescription("Add a shortcut for a command")
    .addStringOption(option => 
      option.setName("command")
        .setDescription("The command to alias")
        .setRequired(true)
        .addChoices(...moderationCommands.map(c => ({ name: c.name, value: c.name })))
    )
    .addStringOption(option => option.setName("shortcut").setDescription("The shortcut (e.g. tm)").setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
];

const badWords = ["badword1", "badword2", "idiot", "stupid"];

function parseDuration(durationStr: string): number {
  const match = durationStr.match(/^(\d+)([dhms])$/);
  if (!match) return 60 * 1000; // Default 1 minute
  const value = parseInt(match[1]);
  const unit = match[2];
  switch (unit) {
    case 'd': return value * 24 * 60 * 60 * 1000;
    case 'h': return value * 60 * 60 * 1000;
    case 'm': return value * 60 * 1000;
    case 's': return value * 1000;
    default: return value * 60 * 1000;
  }
}

async function handleBan(guild: any, targetUser: any, moderator: any, reason: string) {
  const member = await guild.members.fetch(targetUser.id);
  if (!member?.bannable) return "I cannot ban this user.";
  await member.ban({ reason });
  await storage.createModerationLog({
    guildId: guild.id,
    action: "Ban",
    targetUser: targetUser.tag,
    moderator: moderator.tag,
    reason,
  });
  return `Banned ${targetUser.tag} for: ${reason}`;
}

async function handleKick(guild: any, targetUser: any, moderator: any, reason: string) {
  const member = await guild.members.fetch(targetUser.id);
  if (!member?.kickable) return "I cannot kick this user.";
  await member.kick(reason);
  await storage.createModerationLog({
    guildId: guild.id,
    action: "Kick",
    targetUser: targetUser.tag,
    moderator: moderator.tag,
    reason,
  });
  return `Kicked ${targetUser.tag} for: ${reason}`;
}

async function handleTimeout(guild: any, targetUser: any, moderator: any, durationStr: string, reason: string) {
  const member = await guild.members.fetch(targetUser.id);
  if (!member?.moderatable) return "I cannot timeout this user.";
  const durationMs = parseDuration(durationStr);
  await member.timeout(durationMs, reason);
  await storage.createModerationLog({
    guildId: guild.id,
    action: "Timeout",
    targetUser: targetUser.tag,
    moderator: moderator.tag,
    reason: `${reason} (${durationStr})`,
  });
  // Specific response: **تم إسكات ,يوزر الشخص بدون منشن ويحط هذا ايموجي البوت <:1000069623:1459307922252103764> **
  return `**تم إسكات ,${targetUser.username} ${TIMEOUT_EMOJI}**`;
}

async function handleWarn(guild: any, targetUser: any, moderator: any, reason: string) {
  await storage.createModerationLog({
    guildId: guild.id,
    action: "Warn",
    targetUser: targetUser.tag,
    moderator: moderator.tag,
    reason,
  });
  return `Warned ${targetUser.tag} for: ${reason}`;
}

async function handleNick(guild: any, targetUser: any, moderator: any, nickname: string) {
  const member = await guild.members.fetch(targetUser.id);
  if (!member?.manageable) return "I cannot change this user's nickname.";
  await member.setNickname(nickname);
  await storage.createModerationLog({
    guildId: guild.id,
    action: "Nick",
    targetUser: targetUser.tag,
    moderator: moderator.tag,
    reason: `Changed nickname to ${nickname}`,
  });
  return `Changed nickname for ${targetUser.tag} to ${nickname}`;
}

export async function startBot() {
  if (!process.env.DISCORD_TOKEN) return;

  try {
    const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

    client.on(Events.ClientReady, async () => {
      if (process.env.DISCORD_CLIENT_ID) {
        await rest.put(Routes.applicationCommands(process.env.DISCORD_CLIENT_ID), { body: commands });
      }
    });

    client.on(Events.InteractionCreate, async (interaction) => {
      if (!interaction.isChatInputCommand()) return;
      const { commandName, guildId, user, guild } = interaction;
      if (!guildId || !guild) return;

      try {
        let response = "";
        if (commandName === "ban") {
          response = await handleBan(guild, interaction.options.getUser("user"), user, interaction.options.getString("reason") || "No reason");
        } else if (commandName === "kick") {
          response = await handleKick(guild, interaction.options.getUser("user"), user, interaction.options.getString("reason") || "No reason");
        } else if (commandName === "timeout") {
          response = await handleTimeout(guild, interaction.options.getUser("user"), user, interaction.options.getString("duration")!, interaction.options.getString("reason") || "No reason");
        } else if (commandName === "warn") {
          response = await handleWarn(guild, interaction.options.getUser("user"), user, interaction.options.getString("reason")!);
        } else if (commandName === "nick") {
          response = await handleNick(guild, interaction.options.getUser("user"), user, interaction.options.getString("nickname")!);
        } else if (commandName === "alias") {
          const cmd = interaction.options.getString("command")!;
          const shortcut = interaction.options.getString("shortcut")!;
          await storage.addCommandAlias({ guildId, alias: shortcut, command: cmd });
          response = `Added alias: \`${shortcut}\` -> \`${cmd}\``;
        }
        await interaction.reply(response);
      } catch (error) {
        console.error(error);
        await interaction.reply({ content: "Error executing command", ephemeral: true });
      }
    });

    client.on(Events.MessageCreate, async (message: Message) => {
      if (message.author.bot || !message.guildId) return;

      const settings = await storage.getBotSettings(message.guildId);
      const args = message.content.trim().split(/ +/);
      const commandOrAlias = args.shift()?.toLowerCase();
      if (!commandOrAlias) return;

      const aliases = await storage.getCommandAliases(message.guildId);
      const aliasEntry = aliases.find(a => a.alias === commandOrAlias);
      
      // If it's a known command or a registered alias, process it
      const isKnownCommand = ["ban", "kick", "timeout", "warn", "nick"].includes(commandOrAlias);
      const commandName = aliasEntry ? aliasEntry.command : (isKnownCommand ? commandOrAlias : null);

      if (commandName) {
        // Check permissions
        if (!message.member?.permissions.has(PermissionFlagsBits.ModerateMembers)) {
          return; // Silently ignore if no perms to avoid spam
        }

        const targetUser = message.mentions.users.first();
        if (!targetUser) {
          return; // Silently ignore if no user mentioned
        }

        let response = "";
        const reason = args.slice(1).join(" ") || "No reason";

        if (commandName === "ban") {
          response = await handleBan(message.guild, targetUser, message.author, reason);
        } else if (commandName === "kick") {
          response = await handleKick(message.guild, targetUser, message.author, reason);
        } else if (commandName === "timeout") {
          const duration = args[0]?.match(/^\d+[dhms]$/) ? args[0] : "1h";
          const finalReason = args[0]?.match(/^\d+[dhms]$/) ? args.slice(1).join(" ") : args.join(" ");
          response = await handleTimeout(message.guild, targetUser, message.author, duration, finalReason || "No reason");
        } else if (commandName === "warn") {
          response = await handleWarn(message.guild, targetUser, message.author, reason);
        } else if (commandName === "nick") {
          const nickname = args.slice(1).join(" ");
          response = await handleNick(message.guild, targetUser, message.author, nickname);
        }

        if (response) await message.reply(response);
        return;
      }

      // Protections
      if (!settings) return;
      if (settings.antiLink && (message.content.includes("http://") || message.content.includes("https://"))) {
        if (!message.member?.permissions.has(PermissionFlagsBits.Administrator)) {
          await message.delete();
          if (message.channel.isTextBased() && 'send' in message.channel) {
            await message.channel.send(`${message.author}, links not allowed!`);
          }
        }
      }
      if (settings.antiSwear && badWords.some(word => message.content.toLowerCase().includes(word))) {
        if (!message.member?.permissions.has(PermissionFlagsBits.Administrator)) {
          await message.delete();
          if (message.channel.isTextBased() && 'send' in message.channel) {
            await message.channel.send(`${message.author}, watch your language!`);
          }
        }
      }
    });

    await client.login(process.env.DISCORD_TOKEN);
  } catch (error) {
    console.error("Bot failed:", error);
  }
}
