const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder 
} = require('discord.js');

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ] 
});

client.once('clientReady', async () => {
    console.log("==================================================");
    console.log("[BARI ITALY RP] Bot Streamer avviato con successo!");
    console.log(`Connesso come: ${client.user.tag}`);
    console.log("==================================================");
});

client.on('messageCreate', async message => {
    if (message.author.bot) return;
    if (!message.guild) return;

    // --- Comando !streamer ---
    if (message.content.toLowerCase().startsWith('!streamer')) {
        const ID_RUOLO_STREAMER = "1532312175648047195";
        if (!message.member.roles.cache.has(ID_RUOLO_STREAMER)) {
            return message.reply({ 
                content: "❌ Non sei autorizzato a utilizzare questo comando." 
            }).catch(() => {});
        }

        const args = message.content.slice(9).trim().split(' ');
        const piattaforma = args[0];
        const utente = args[1];
        const link = args[2];

        if (!piattaforma || !utente || !link) {
            return message.reply({ 
                content: "❌ Uso corretto del comando: `!streamer <piattaforma> <nome_utente> <link_diretta>`" 
            }).catch(() => {});
        }

        await message.delete().catch(() => {});

        const ID_CANALE_TARGET = "1527313773021368410";
        const targetChannel = message.guild.channels.cache.get(ID_CANALE_TARGET);

        if (!targetChannel) {
            return console.error("Canale degli annunci live non trovato!");
        }

        const ID_RUOLO_PING = "1529854425177522237";
        const nomeUtenteDiscord = message.member.displayName;
        const avatarUtenteDiscord = message.author.displayAvatarURL({ dynamic: true });

        const embedStreamer = new EmbedBuilder()
            .setColor(0xEB415A)
            .setAuthor({ 
                name: `Live avviata da ${nomeUtenteDiscord}`, 
                iconURL: avatarUtenteDiscord 
            })
            .setTitle("🔴 LIVE — STREAMING ONLINE")
            .setDescription(
                `--------------------------------------------------\n` +
                `- \n` +
                `▶️ **${utente}** è in LIVE su **${piattaforma}**!\n` +
                `--------------------------------------------------\n` +
                `- \n` +
                `📌 **Vieni a guardare la diretta!** 🎬\n` +
                `🔗 **Link diretto:**\n` +
                `[Clicca qui per guardare](${link})\n` +
                `--------------------------------------------------\n` +
                `- \n` +
                `👤 **Streamer:** \`${utente}\`\n` +
                `🎮 **Piattaforma:** \`${piattaforma}\``
            )
            .setFooter({ text: "Bari Italy RP • Gestione Social", iconURL: message.guild.iconURL() })
            .setTimestamp();

        await targetChannel.send({ 
            content: `<@&${ID_RUOLO_PING}>`, 
            embeds: [embedStreamer] 
        });
    }
});

client.login(TOKEN);