const {
  Client,
  Collection,
  GatewayIntentBits,
  Partials,
  User,
  EmbedBuilder,
} = require("discord.js");

const fs = require("fs");
const { DisTube } = require("distube");
const { SpotifyPlugin } = require("@distube/spotify");
const { SoundCloudPlugin } = require("@distube/soundcloud");
const { YtDlpPlugin } = require("@distube/yt-dlp");
const ffmpeg = require("ffmpeg-static");
const { options } = require("../settings/config");

class JUGNU extends Client {
  constructor() {
    super({
      partials: [
        Partials.Channel,
        Partials.GuildMember,
        Partials.Message,
        Partials.User,
      ],
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
      ],
      shards: "auto",
      failIfNotExists: false,
      allowedMentions: {
        parse: ["everyone", "roles", "users"],
        repliedUser: false,
      },
    });

    this.events = new Collection();
    this.cooldowns = new Collection();
    this.commands = new Collection();
    this.slashCommands = new Collection(); // ✅ مهم
    this.aliases = new Collection();
    this.temp = new Collection();
    this.config = require("../settings/config");

    // ✅ DisTube v5 — نفس منطق الكود الشغال
    this.distube = new DisTube(this, {
      emitNewSongOnly: true,
      emitAddSongWhenCreatingQueue: false,
      emitAddListWhenCreatingQueue: true,
      ffmpeg: { path: ffmpeg },

     plugins: [
  new SpotifyPlugin(),
  new SoundCloudPlugin(),
  new YtDlpPlugin({ update: true }),
],
    });
  }

  start(token) {
    ["handler", "DistubeEvents", "utils"].forEach((handler) => {
      require(`./${handler}`)(this);
    });
    this.login(token);
  }

  getFooter(user) {
    if (!options.embedFooter) return { text: " ", iconURL: " " };

    return {
      text: `-  ${user.username}`,
      iconURL: user.displayAvatarURL({ dynamic: true }),
    };
  }

  embed(interaction, data) {
    const user = interaction.user || interaction.author;

    const payload = {
      embeds: [
        new EmbedBuilder()
          .setColor(this.config.embed.color)
          .setDescription(`>>> ${data.substring(0, 3000)}`)
          .setFooter(this.getFooter(user)),
      ],
    };

    if (interaction.deferred) interaction.followUp(payload).catch(() => {});
    else interaction.reply(payload).catch(() => {});
  }
}

module.exports = JUGNU;
