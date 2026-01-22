const { cooldown, check_dj, databasing } = require("../handlers/functions");
const client = require("..");
const { PREFIX: botPrefix, emoji } = require("../settings/config");
const { PermissionsBitField, EmbedBuilder } = require("discord.js");

client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.guild || !message.id) return;

  await databasing(message.guildId, message.author.id);

  // الحصول على البريفكس من الإعدادات أو استخدام البريفكس الافتراضي
  let settings = await client.music.get(message.guild.id);
  let prefix = settings?.prefix || botPrefix;
  
  console.log(`📩 Message received: "${message.content}"`);
  console.log(`🔧 Current prefix: "${prefix}"`);
  console.log(`👤 Author: ${message.author.tag}`);
  console.log(`📝 Guild settings:`, settings);
  
  // التأكد من أن البريفكس غير حساس لحالة الأحرف
  let mentionprefix = new RegExp(
    `^(<@!?${client.user.id}>|${escapeRegex(prefix.toLowerCase())})\\s*`, "i"
  );

  if (!mentionprefix.test(message.content.toLowerCase())) {
    console.log(`❌ Message doesn't start with prefix`);
    return;
  }

  const [, nprefix] = message.content.toLowerCase().match(mentionprefix);
  console.log(`✅ Prefix matched: "${nprefix}"`);

  const args = message.content.slice(nprefix.length).trim().split(/ +/);
  const cmd = args.shift().toLowerCase();
  
  console.log(`🎯 Command: "${cmd}"`);
  console.log(`📦 Args:`, args);

  if (cmd.length === 0) {
    if (nprefix.includes(client.user.id)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.embed.color)
            .setDescription(
              ` ${emoji.SUCCESS} To See My All Commands Type  \`${prefix}help\``
            ),
        ],
      });
    }
  }

  const command =
    client.mcommands.get(cmd) ||
    client.mcommands.find((cmds) => cmds.aliases && cmds.aliases.includes(cmd));

  if (!command) {
    console.log(`⚠️ Command not found: "${cmd}"`);
    return;
  }
  
  console.log(`✅ Command found: ${command.name}`);

  if (command) {
    let queue = client.distube.getQueue(message.guild.id);
    let voiceChannel = message.member.voice.channel;
    let botChannel = message.guild.members.me.voice.channel;
    let checkDJ = await check_dj(client, message.member, queue?.songs[0]);

    if (
      !message.member.permissions.has(
        PermissionsBitField.resolve(command.userPermissions)
      )
    ) {
      return client.embed(
        message,
        `You Don't Have Permission to Use \`${command.name}\` Command!!`
      );
    } else if (
      !message.guild.members.me.permissions.has(
        PermissionsBitField.resolve(command.botPermissions)
      )
    ) {
      return client.embed(
        message,
        `I Don't Have Permission to Run \`${command.name}\` Command!!`
      );
    } else if (cooldown(message, command)) {
      return client.embed(
        message,
        ` You are On Cooldown , wait \`${cooldown(
          message,
          command
        ).toFixed()}\` Seconds`
      );
    } else if (command.inVoiceChannel && !voiceChannel) {
      return client.embed(
        message,
        `${emoji.ERROR} You Need to Join Voice Channel`
      );
    } else if (
      command.inSameVoiceChannel &&
      botChannel &&
      !botChannel?.equals(voiceChannel)
    ) {
      return client.embed(
        message,
        `${emoji.ERROR} You Need to Join ${botChannel} Voice Channel`
      );
    } else if (command.Player && !queue) {
      return client.embed(message, `${emoji.ERROR} Music Not Playing`);
    } else if (command.djOnly && checkDJ) {
      return client.embed(
        message,
        `${emoji.ERROR} You are not DJ and also you are not song requester..`
      );
    } else {
      console.log(`🚀 Executing command: ${command.name}`);
      command.run(client, message, args, nprefix, queue);
    }
  }
});

function escapeRegex(newprefix) {
  return newprefix.replace(/[.*+?^${}()|[\]\\]/g, `\\$&`);
}