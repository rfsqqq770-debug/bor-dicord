const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    Partials 
} = require('discord.js');

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.GuildMember]
});

const WELCOME_CHANNEL_ID = "1527306420176031935";

client.once('clientReady', () => {
    console.log("==================================================");
    console.log("[BARI ITALY RP] Bot Benvenuto Automatico Avviato!");
    console.log(`Connesso come: ${client.user.tag}`);
    console.log("==================================================");
});

client.on('guildMemberAdd', async member => {
    try {
        const channel = await member.guild.channels.fetch(WELCOME_CHANNEL_ID);
        if (!channel) return;

        const userAvatar = member.user.displayAvatarURL({ extension: 'png', size: 256 });
        const memberCount = member.guild.memberCount;

        const embed = new EmbedBuilder()
            .setColor(0x0099ff)
            .setAuthor({ 
                name: "itBary, Italy RP BOT 🍝", 
                iconURL: member.guild.iconURL({ extension: 'png' }) 
            })
            .setDescription(
                `🏙️ **BENVENUTO A BARI RP**\n\n` +
                `Ciao <@${member.id}> e benvenuto/a su **Bari, Italy Rp[EH]!** 🇮🇹\n\n` +
                `Siamo felicissimi di averti qui con noi. La nostra community cresce sempre di più grazie a te!\n\n` +
                `📋 **I tuoi prossimi passi consigliati:**\n` +
                `◆ Fai la cittadinanza in <#1527308611573907586>\n` +
                `◆ Richiedi la patente in <#1527308686198964234>\n` +
                `◆ Richiedi il porto d'armi in <#1527308869448110080>\n` +
                `◆ Leggi il regolamento Discord in <#1527305452608553081>\n` +
                `◆ Leggi il regolamento generale in <#1527305707492474994>\n\n` +
                `📊 Sei il nostro **${memberCount}° cittadino** nella famiglia!\n\n` +
                `*Buon divertimento e buon RP da parte di tutto lo Staff!* ✨`
            )
            .setThumbnail(userAvatar) 
            .setImage('https://i.postimg.cc/Kz54sKSh/bary-rp-bot.webp');

        await channel.send({ 
            content: `<@${member.id}>`, 
            embeds: [embed] 
        });

        console.log(`[BENVENUTO INVIATO] Mandato messaggio per ${member.user.tag} (${memberCount}° membro)`);
    } catch (err) {
        console.error("Errore nell'invio del messaggio di benvenuto:", err);
    }
});

client.login(TOKEN);