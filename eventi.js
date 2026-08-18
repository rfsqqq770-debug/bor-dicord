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
    partials: [Partials.Message, Partials.Channel, Partials.GuildMember]
});


// Configurazioni ID
const ALLOWED_ROLE_ID = "1533187626436137164"; // Ruolo che può usare i comandi
const PING_ROLE_ID = "1533106230086729868";     // Ruolo da pingare
const EVENT_CHANNEL_ID = "1527306892353736884";  // Canale per i comandi !event
const WINNER_CHANNEL_ID = "1538944119676604416"; // Canale per i comandi !vincitore
const EVENT_IMAGE = "https://i.postimg.cc/Kz54sKSh/bary-rp-bot.webp";

client.once('clientReady', () => {
    console.log("==================================================");
    console.log("[BARI ITALY RP] Bot Eventi & Vincitori Avviato!");
    console.log(`Connesso come: ${client.user.tag}`);
    console.log("==================================================");
});

client.on('messageCreate', async message => {
    if (message.author.bot) return;
    if (!message.guild) return;

    const content = message.content.trim();

    // ==========================================
    // COMANDO: !event
    // ==========================================
    if (content.toLowerCase().startsWith('!event')) {
        if (!message.member.roles.cache.has(ALLOWED_ROLE_ID)) {
            return message.reply("❌ Non hai il permesso di utilizzare questo comando!");
        }

        // Estrae tutto quello che c'è dopo !event e lo divide usando il trattino alto -
        const argsText = content.slice(6).trim();
        const parts = argsText.split('-').map(p => p.trim());

        if (parts.length < 3) {
            return message.reply("⚠️ Usa il comando separando le sezioni con il trattino `-`!\nEsempio:\n`!event Piazza del Duomo - 21:30 - Riunione generale della polizia e sfilata con tutti i mezzi in servizio!`");
        }

        const luogo = parts[0];
        const orario = parts[1];
        const dettagli = parts.slice(2).join(' - ');

        try {
            const eventChannel = await message.guild.channels.fetch(EVENT_CHANNEL_ID);
            if (!eventChannel) return message.reply("❌ Canale eventi non trovato!");

            const embed = new EmbedBuilder()
                .setColor(0xFF4500)
                .setAuthor({ name: "📢 NUOVO EVENTO - BARI ITALY RP", iconURL: message.guild.iconURL({ extension: 'png' }) })
                .setTitle("🚨 PARTECIPA AL PROSSIMO EVENTO IN CITTA")
                .setDescription(
                    `Un nuovo evento è stato organizzato nella nostra città! Preparatevi e non mancate.\n\n` +
                    `📍 **Luogo:** \`${luogo}\`\n` +
                    `⏰ **Orario:** \`${orario}\`\n\n` +
                    `📝 **Dettagli:**\n${dettagli}`
                )
                .setImage(EVENT_IMAGE)
                .setFooter({ text: `Annunciato da ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ extension: 'png' }) });

            await eventChannel.send({ 
                content: `<@&${PING_ROLE_ID}> 🚨 **ATTENZIONE NUOVO EVENTO IN PROGRAMMA!**`, 
                embeds: [embed] 
            });

            await message.delete().catch(() => {});
        } catch (err) {
            console.error("Errore comando !event:", err);
        }
    }

    // ==========================================
    // COMANDO: !vincitore
    // ==========================================
    if (content.toLowerCase().startsWith('!vincitore')) {
        if (!message.member.roles.cache.has(ALLOWED_ROLE_ID)) {
            return message.reply("❌ Non hai il permesso di utilizzare questo comando!");
        }

        const targetUser = message.mentions.users.first();
        if (!targetUser) {
            return message.reply("⚠️ Devi taggare un utente! Esempio: `!vincitore @utente - Nome Evento - Motivo`");
        }

        // Pulisce il testo rimuovendo il comando e la menzione, poi divide per trattino -
        const rawArgs = content.replace('!vincitore', '').replace(`<@${targetUser.id}>`, '').replace(`<@!${targetUser.id}>`, '').trim();
        const parts = rawArgs.split('-').map(p => p.trim());

        if (parts.length < 2) {
            return message.reply("⚠️ Usa il comando separando con il trattino `-`! Esempio:\n`!vincitore @hwudi - Gara F1 - Ha superato tutti`");
        }

        const evento = parts[0] || "Evento cittadino";
        const motivo = parts.slice(1).join(' - ') || "Grande vittoria";

        try {
            const winnerChannel = await message.guild.channels.fetch(WINNER_CHANNEL_ID);
            if (!winnerChannel) return message.reply("❌ Canale vincitori non trovato!");

            const embed = new EmbedBuilder()
                .setColor(0xFFD700)
                .setAuthor({ name: "🏆 PREMIAZIONE VINCITORE", iconURL: message.guild.iconURL({ extension: 'png' }) })
                .setDescription(
                    `🎉 Congratulazioni a <@${targetUser.id}>!\n\n` +
                    `🎯 **Evento:**\n${evento}\n\n` +
                    `🏅 **Perché ha vinto:**\n${motivo}`
                )
                .setThumbnail(targetUser.displayAvatarURL({ extension: 'png', size: 256 }));

            await winnerChannel.send({ 
                content: `<@&${PING_ROLE_ID}> 🏆 **ABBIAMO UN VINCITORE!**`, 
                embeds: [embed] 
            });

            await message.delete().catch(() => {});
        } catch (err) {
            console.error("Errore comando !vincitore:", err);
        }
    }
});

client.login(TOKEN);