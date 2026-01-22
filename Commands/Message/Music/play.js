const { Message, PermissionFlagsBits } = require("discord.js");
const JUGNU = require("../../../handlers/Client");
const { Queue } = require("distube");
const yts = require("yt-search");

module.exports = {
  name: "play",
  aliases: ["p", "song"],
  description: `Play your favorite song by name/link`,
  userPermissions: PermissionFlagsBits.Connect,
  botPermissions: PermissionFlagsBits.Connect,
  category: "Music",
  cooldown: 5,
  inVoiceChannel: true,
  inSameVoiceChannel: true,
  Player: false,
  djOnly: true,

  /**
   * @param {JUGNU} client
   * @param {Message} message
   * @param {String[]} args
   * @param {Queue} queue
   */
  run: async (client, message, args, queue) => {
    let song = args.join(" ");
    
    if (!song) {
      return client.embed(
        message,
        `${client.config.emoji.ERROR} You Need to Provide Song Name/Link`
      );
    }
    
    let { channel } = message.member.voice;
    
    try {
      // إذا كان لينك مباشر، شغله عادي
      if (song.includes("http://") || song.includes("https://")) {
        await client.distube.play(channel, song, {
          member: message.member,
          textChannel: message.channel,
          message: message,
        });
      } else {
        // إذا كان بحث، استخدم yt-search
        const searchResults = await yts(song);
        if (!searchResults || !searchResults.videos.length) {
          return client.embed(
            message,
            `${client.config.emoji.ERROR} No results found for: \`${song}\``
          );
        }
        
        // خذ أول نتيجة
        const video = searchResults.videos[0];
        
        await client.distube.play(channel, video.url, {
          member: message.member,
          textChannel: message.channel,
          message: message,
        });
      }
    } catch (error) {
      console.error("Play command error:", error);
      return client.embed(
        message,
        `${client.config.emoji.ERROR} An error occurred while playing: \`${error.message}\``
      );
    }
  },
};