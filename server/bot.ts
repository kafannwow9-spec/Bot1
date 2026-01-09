import { Client, GatewayIntentBits, Events, REST, Routes, SlashCommandBuilder, PermissionFlagsBits, type Interaction, Message, EmbedBuilder } from "discord.js";
import { storage } from "./storage";
import { format } from "date-fns";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

const TIMEOUT_EMOJI = "<:1000069623:1459307922252103764>";
const WARN_EMOJI = "<:1000069628:1459314982574489876>";
const UNTIMEOUT_EMOJI = "<:Talk:1459320327837581383>";
const BAN_EMOJI = "<:kick:1459321440720650312>";

const moderationCommands = [
  { name: "ban", description: "حظر عضو من السيرفر" },
  { name: "kick", description: "طرد عضو من السيرفر" },
  { name: "timeout", description: "إسكات عضو لفترة محددة" },
  { name: "untimeout", description: "فك الإسكات عن عضو" },
  { name: "unban", description: "فك الحظر عن عضو" },
  { name: "warn", description: "تحذير عضو" },
  { name: "nick", description: "تغيير لقب عضو" },
];

const commands = [
  new SlashCommandBuilder()
    .setName("ban")
    .setDescription("حظر عضو من السيرفر")
    .addUserOption(option => option.setName("user").setDescription("الشخص المراد حظره").setRequired(true))
    .addStringOption(option => option.setName("reason").setDescription("سبب الحظر"))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  new SlashCommandBuilder()
    .setName("unban")
    .setDescription("فك الحظر عن عضو")
    .addStringOption(option => option.setName("user_id").setDescription("ID الشخص المراد فك الحظر عنه").setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  new SlashCommandBuilder()
    .setName("kick")
    .setDescription("طرد عضو من السيرفر")
    .addUserOption(option => option.setName("user").setDescription("الشخص المراد طرده").setRequired(true))
    .addStringOption(option => option.setName("reason").setDescription("سبب الطرد"))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
  new SlashCommandBuilder()
    .setName("timeout")
    .setDescription("إسكات عضو لفترة محددة")
    .addUserOption(option => option.setName("user").setDescription("الشخص المراد إسكاته").setRequired(true))
    .addStringOption(option => option.setName("duration").setDescription("المدة (مثلاً 1d, 1h, 30m)").setRequired(true))
    .addStringOption(option => option.setName("reason").setDescription("سبب الإسكات"))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  new SlashCommandBuilder()
    .setName("untimeout")
    .setDescription("فك الإسكات عن عضو")
    .addUserOption(option => option.setName("user").setDescription("الشخص المراد فك الإسكات عنه").setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  new SlashCommandBuilder()
    .setName("warn")
    .setDescription("تحذير عضو")
    .addUserOption(option => option.setName("user").setDescription("الشخص المراد تحذيره").setRequired(true))
    .addStringOption(option => option.setName("reason").setDescription("سبب التحذير"))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  new SlashCommandBuilder()
    .setName("nick")
    .setDescription("تغيير لقب عضو")
    .addUserOption(option => option.setName("user").setDescription("العضو").setRequired(true))
    .addStringOption(option => option.setName("nickname").setDescription("اللقب الجديد").setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames),
  new SlashCommandBuilder()
    .setName("alias")
    .setDescription("إضافة اختصار لأمر")
    .addStringOption(option => 
      option.setName("command")
        .setDescription("الأمر المراد صنع اختصار له")
        .setRequired(true)
        .addChoices(...moderationCommands.map(c => ({ name: c.name, value: c.name })))
    )
    .addStringOption(option => option.setName("shortcut").setDescription("الاختصار (مثلاً tm)").setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
];

async function handleUnban(guild: any, userId: string, moderator: any) {
  try {
    await guild.members.unban(userId);
    await storage.createModerationLog({
      guildId: guild.id,
      action: "Unban",
      targetUser: userId,
      targetUserId: userId,
      moderator: moderator.tag,
      reason: "فك حظر",
    });
    return `**لقد تم فك الحظر عن ، <@${userId}> ✅**`;
  } catch (e) {
    return "**لايمكنني فك الحظر عن هذا الشخص، تأكد من الـ ID 🙄**";
  }
}

function parseDuration(durationStr: string): number {
  const match = durationStr.match(/^(\d+)([dhms])$/);
  if (!match) return 60 * 1000;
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
  try {
    const member = await guild.members.fetch(targetUser.id);
    if (!member?.bannable) return "**لايمكنني إعطاء بان لهذا الشخص، 🙄**";
    await member.ban({ reason });
    await storage.createModerationLog({
      guildId: guild.id,
      action: "Ban",
      targetUser: targetUser.tag,
      targetUserId: targetUser.id,
      moderator: moderator.tag,
      reason,
    });
    return `**لقد تم حظر ${targetUser.username} من السيرفر ، ✈️✅**`;
  } catch (e) {
    return "**حدث خطأ أثناء محاولة الحظر. 🙄**";
  }
}

async function handleKick(guild: any, targetUser: any, moderator: any, reason: string) {
  try {
    const member = await guild.members.fetch(targetUser.id);
    if (!member?.kickable) return "**لايمكنني طرد هذا الشخص، 🙄**";
    await member.kick(reason);
    await storage.createModerationLog({
      guildId: guild.id,
      action: "Kick",
      targetUser: targetUser.tag,
      targetUserId: targetUser.id,
      moderator: moderator.tag,
      reason,
    });
    return `**تم طرد ${targetUser.username} بنجاح. ✅**`;
  } catch (e) {
    return "**حدث خطأ أثناء محاولة الطرد. 🙄**";
  }
}

async function handleTimeout(guild: any, targetUser: any, moderator: any, durationStr: string, reason: string) {
  try {
    const member = await guild.members.fetch(targetUser.id);
    if (!member?.moderatable) return "**لايمكنني إسكات هذا الشخص، 🙄**";
    const durationMs = parseDuration(durationStr);
    await member.timeout(durationMs, reason);
    await storage.createModerationLog({
      guildId: guild.id,
      action: "Timeout",
      targetUser: targetUser.tag,
      targetUserId: targetUser.id,
      moderator: moderator.tag,
      reason: `${reason} (${durationStr})`,
    });
    return `**تم إسكات ,${targetUser.username} ${TIMEOUT_EMOJI}**`;
  } catch (e) {
    return "**حدث خطأ أثناء محاولة الإسكات. 🙄**";
  }
}

async function handleWarn(guild: any, targetUser: any, moderator: any, reason: string) {
  await storage.createModerationLog({
    guildId: guild.id,
    action: "Warn",
    targetUser: targetUser.tag,
    targetUserId: targetUser.id,
    moderator: moderator.tag,
    reason,
  });

  const warnings = await (storage as any).getWarningsForUser(guild.id, targetUser.id);
  const today = new Date();
  const warningsToday = warnings.filter((w: any) => {
    const d = new Date(w.createdAt);
    return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
  });

  const count = warningsToday.length;
  let escalationMsg = "";

  try {
    const member = await guild.members.fetch(targetUser.id);
    if (member?.moderatable) {
      if (count === 2) {
        await member.timeout(5 * 60 * 1000, "تخطي التحذير الثاني");
        escalationMsg = "\n**تم إسكات الشخص لمدة 5 دقائق لتلقيه تحذيرين.**";
      } else if (count === 3) {
        await member.timeout(15 * 60 * 1000, "تخطي التحذير الثالث");
        escalationMsg = "\n**تم إسكات الشخص لمدة 15 دقيقة لتلقيه 3 تحذيرات.**";
      } else if (count > 3) {
        const multiplier = Math.pow(2, count - 3);
        const duration = 15 * multiplier * 60 * 1000;
        await member.timeout(duration, `تخطي التحذير ${count}`);
        escalationMsg = `\n**تم إسكات الشخص لمدة ${15 * multiplier} دقيقة لتكرار التحذيرات.**`;
      }
    }
  } catch (e) {
    console.error("Escalation failed", e);
  }

  const embed = new EmbedBuilder()
    .setColor(0xFF0000)
    .setDescription(`**لقد تم تحذير <@${targetUser.id}>${reason !== "No reason" ? `، بسبب ${reason}` : ""} ${WARN_EMOJI}**${escalationMsg}`);

  return { embeds: [embed] };
}

async function handleNick(guild: any, targetUser: any, moderator: any, nickname: string) {
  try {
    const member = await guild.members.fetch(targetUser.id);
    if (!member?.manageable) return "**لايمكنني تغيير لقب هذا الشخص، 🙄**";
    await member.setNickname(nickname);
    await storage.createModerationLog({
      guildId: guild.id,
      action: "Nick",
      targetUser: targetUser.tag,
      targetUserId: targetUser.id,
      moderator: moderator.tag,
      reason: `Changed nickname to ${nickname}`,
    });
    return `**تم تغيير لقب ${targetUser.username} بنجاح. ✅**`;
  } catch (e) {
    return "**حدث خطأ أثناء محاولة تغيير اللقب. 🙄**";
  }
}

async function handleUntimeout(guild: any, targetUser: any, moderator: any) {
  try {
    const member = await guild.members.fetch(targetUser.id);
    if (!member?.moderatable) return "**لايمكنني فك الإسكات عن هذا الشخص، 🙄**";
    await member.timeout(null);
    await storage.createModerationLog({
      guildId: guild.id,
      action: "Untimeout",
      targetUser: targetUser.tag,
      targetUserId: targetUser.id,
      moderator: moderator.tag,
      reason: "Un-timeout",
    });
    return `**لقد تم فك الإسكات عن ، ${targetUser.username} ${UNTIMEOUT_EMOJI}**`;
  } catch (e) {
    return "**حدث خطأ أثناء محاولة فك الإسكات. 🙄**";
  }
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
        let response: any = "";
        if (commandName === "ban") {
          response = await handleBan(guild, interaction.options.getUser("user"), user, interaction.options.getString("reason") || "No reason");
        } else if (commandName === "unban") {
          response = await handleUnban(guild, interaction.options.getString("user_id")!, user);
        } else if (commandName === "kick") {
          response = await handleKick(guild, interaction.options.getUser("user"), user, interaction.options.getString("reason") || "No reason");
        } else if (commandName === "timeout") {
          response = await handleTimeout(guild, interaction.options.getUser("user"), user, interaction.options.getString("duration")!, interaction.options.getString("reason") || "No reason");
        } else if (commandName === "untimeout") {
          response = await handleUntimeout(guild, interaction.options.getUser("user"), user);
        } else if (commandName === "warn") {
          response = await handleWarn(guild, interaction.options.getUser("user"), user, interaction.options.getString("reason") || "No reason");
        } else if (commandName === "nick") {
          response = await handleNick(guild, interaction.options.getUser("user"), user, interaction.options.getString("nickname")!);
        } else if (commandName === "alias") {
          const cmd = interaction.options.getString("command")!;
          const shortcut = interaction.options.getString("shortcut")!;
          await storage.addCommandAlias({ guildId, alias: shortcut, command: cmd });
          response = `تم إضافة الاختصار: \`${shortcut}\` -> \`${cmd}\``;
        }
        await interaction.reply(response);
      } catch (error) {
        console.error(error);
        await interaction.reply({ content: "خطأ في تنفيذ الأمر", ephemeral: true });
      }
    });

    client.on(Events.MessageCreate, async (message: Message) => {
      if (message.author.bot || !message.guildId) return;

      const args = message.content.trim().split(/ +/);
      const commandOrAlias = args.shift()?.toLowerCase();
      if (!commandOrAlias) return;

      const aliases = await storage.getCommandAliases(message.guildId);
      const aliasEntry = aliases.find(a => a.alias === commandOrAlias);
      const isKnownCommand = ["ban", "kick", "timeout", "warn", "nick"].includes(commandOrAlias);
      const commandName = aliasEntry ? aliasEntry.command : (isKnownCommand ? commandOrAlias : null);

      if (commandName) {
        if (!message.member?.permissions.has(PermissionFlagsBits.ModerateMembers)) return;
        const targetUser = message.mentions.users.first();
        if (!targetUser) return;

        let response: any = "";
        if (commandName === "ban") {
          response = await handleBan(message.guild, targetUser, message.author, args.slice(1).join(" ") || "No reason");
        } else if (commandName === "unban") {
          response = await handleUnban(message.guild, args[0], message.author);
        } else if (commandName === "kick") {
          response = await handleKick(message.guild, targetUser, message.author, args.slice(1).join(" ") || "No reason");
        } else if (commandName === "timeout") {
          const duration = args[1]?.match(/^\d+[dhms]$/) ? args[1] : "1h";
          const reason = args[1]?.match(/^\d+[dhms]$/) ? args.slice(2).join(" ") : args.slice(1).join(" ");
          response = await handleTimeout(message.guild, targetUser, message.author, duration, reason || "No reason");
        } else if (commandName === "untimeout") {
          response = await handleUntimeout(message.guild, targetUser, message.author);
        } else if (commandName === "warn") {
          response = await handleWarn(message.guild, targetUser, message.author, args.slice(1).join(" ") || "No reason");
        } else if (commandName === "nick") {
          response = await handleNick(message.guild, targetUser, message.author, args.slice(1).join(" "));
        }
        if (response) await message.reply(response);
        return;
      }

      // Handle .warnings command
      if (message.content.startsWith(".warnings")) {
        const targetUser = message.mentions.users.first() || message.author;
        const warnings = await (storage as any).getWarningsForUser(message.guildId, targetUser.id);
        
        const embed = new EmbedBuilder()
          .setTitle(`سجل التحذيرات لـ ${targetUser.username}`)
          .setColor(0xFF0000)
          .setThumbnail(targetUser.displayAvatarURL());

        if (warnings.length === 0) {
          embed.setDescription("لا يوجد تحذيرات مسجلة لهذا الشخص.");
        } else {
          warnings.forEach((w: any, i: number) => {
            const dateStr = format(new Date(w.createdAt), "yyyy/MM/dd HH:mm");
            embed.addFields({
              name: `تحذير #${i + 1}`,
              value: `**المشرف:** ${w.moderator}\n**السبب:** ${w.reason || "لا يوجد"}\n**التاريخ:** ${dateStr}`,
              inline: false
            });
          });
        }
        await message.reply({ embeds: [embed] });
        return;
      }
    });

    await client.login(process.env.DISCORD_TOKEN);
  } catch (error) {
    console.error("Bot failed:", error);
  }
}
