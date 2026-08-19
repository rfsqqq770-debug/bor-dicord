const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('🤖 Bot Bari Italy RP è online!');
});

app.listen(PORT, () => {
    console.log(`🌐 Server web avviato sulla porta ${PORT}`);
});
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

const ID_CANALE_LOCKDOWN_LOG = "1527306315267838103";
const ID_CANALE_BENVENUTO = "1527306420176031935";

const RUOLO_AUTORIZZATO_SSU = "1528164556432474112";
const RUOLO_AUTORIZZATO_LOCK = "1534143169078497310";

client.once('clientReady', async () => {
    console.log("==================================================");
    console.log("[BOT] Sistema avviato con successo!");
    console.log(`Connesso come: ${client.user.tag}`);
    console.log("==================================================");
});

client.on('guildMemberAdd', async member => {
    try {
        const canaleBenvenuto = member.guild.channels.cache.get(ID_CANALE_BENVENUTO);
        if (!canaleBenvenuto) return;

        const memberCount = member.guild.memberCount;

        const embedBenvenuto = new EmbedBuilder()
            .setColor(0x3498DB)
            .setTitle("🏙️ BENVENUTO A BARI RP")
            .setDescription(
                `Ciao <@${member.id}> e benvenuto/a su **Bari, Italy Rp[EH]!** 🇮🇹\n\n` +
                "Siamo felicissimi di averti qui con noi. La nostra community cresce sempre di più grazie a te!\n\n" +
                "📋 **I tuoi prossimi passi consigliati:**\n" +
                "◆ Fai la cittadinanza in <#1527306315267838103> 💳\n" +
                "◆ Richiedi la patente in 🚗 **richiesta-patente**\n" +
                "◆ Richiedi il porto d'armi in 🔫 **richiesta-porto-d-armi**\n" +
                "◆ Leggi il regolamento Discord in 📕 **regolamento-discord**\n" +
                "◆ Leggi il regolamento generale in 📄 **regolamento-roleplay**\n\n" +
                `📊 Sei il nostro **${memberCount}°** cittadino nella famiglia!\n\n` +
                "*Buon divertimento e buon RP da parte di tutto lo Staff!* ✨"
            )
            .setImage("https://i.imgur.com/84b1x9u.jpeg")
            .setTimestamp();

        await canaleBenvenuto.send({ 
            content: `<@${member.id}>`, 
            embeds: [embedBenvenuto] 
        });
    } catch (error) {
        console.error("Errore nell'invio del messaggio di benvenuto:", error);
    }
});

client.on('messageCreate', async message => {
    if (message.author.bot) return;

    if (message.content === '!ssu') {
        if (!message.member.roles.cache.has(RUOLO_AUTORIZZATO_SSU)) {
            return message.reply({ content: "❌ Non hai i permessi necessari per usare questo comando.", ephemeral: true });
        }

        const embedSsu = new EmbedBuilder()
            .setColor(0x2ECC71)
            .setTitle("🟢 SERVER AVVIATO (SSU)")
            .setDescription("Il server è ufficialmente **APERTO**! Entrate in città e buon RP a tutti! 🚀")
            .setTimestamp();

        await message.channel.send({ embeds: [embedSsu] });
        await message.delete().catch(() => {});
    }

    if (message.content === '!ssd') {
        if (!message.member.roles.cache.has(RUOLO_AUTORIZZATO_SSU)) {
            return message.reply({ content: "❌ Non hai i permessi necessari per usare questo comando.", ephemeral: true });
        }

        const embedSsd = new EmbedBuilder()
            .setColor(0xE74C3C)
            .setTitle("🔴 SERVER CHIUSO (SSD)")
            .setDescription("Il server è stato **CHIUSO** dallo Staff. Grazie per la partecipazione, a presto!")
            .setTimestamp();

        await message.channel.send({ embeds: [embedSsd] });
        await message.delete().catch(() => {});
    }

    if (message.content === '!lockdown') {
        if (!message.member.roles.cache.has(RUOLO_AUTORIZZATO_LOCK)) {
            return message.reply({ content: "❌ Non possiedi il ruolo autorizzato per eseguire il lockdown.", ephemeral: true });
        }

        try {
            const channels = message.guild.channels.cache.filter(c => c.isTextBased());
            for (const [id, channel] of channels) {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                    SendMessages: false
                }).catch(() => {});
            }

            const canaleLog = message.guild.channels.cache.get(ID_CANALE_LOCKDOWN_LOG);
            if (canaleLog) {
                const embedLock = new EmbedBuilder()
                    .setColor(0xE74C3C)
                    .setTitle("🔒 ATTENZIONE: SERVER IN LOCKDOWN")
                    .setDescription("Tutti i canali sono stati bloccati dallo Staff. Attendere ulteriori comunicazioni.")
                    .setTimestamp();

                await canaleLog.send({ embeds: [embedLock] });
            }

            await message.reply({ content: "🔒 Lockdown eseguito con successo su tutti i canali.", ephemeral: true });
        } catch (error) {
            console.error("Errore durante il lockdown:", error);
            await message.reply({ content: "⚠️ Si è verificato un errore durante l'esecuzione del lockdown.", ephemeral: true });
        }
    }

    if (message.content === '!unlockdown') {
        if (!message.member.roles.cache.has(RUOLO_AUTORIZZATO_LOCK)) {
            return message.reply({ content: "❌ Non possiedi il ruolo autorizzato per rimuovere il lockdown.", ephemeral: true });
        }

        try {
            const channels = message.guild.channels.cache.filter(c => c.isTextBased());
            for (const [id, channel] of channels) {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                    SendMessages: null
                }).catch(() => {});
            }

            const canaleLog = message.guild.channels.cache.get(ID_CANALE_LOCKDOWN_LOG);
            if (canaleLog) {
                const embedUnlock = new EmbedBuilder()
                    .setColor(0x2ECC71)
                    .setTitle("🔓 LOCKDOWN RIMOSSO")
                    .setDescription("Il lockdown è terminato. I canali sono nuovamente accessibili.")
                    .setTimestamp();

                await canaleLog.send({ embeds: [embedUnlock] });
            }

            await message.reply({ content: "🔓 Lockdown rimosso con successo da tutti i canali.", ephemeral: true });
        } catch (error) {
            console.error("Errore durante l'unlockdown:", error);
            await message.reply({ content: "⚠️ Si è verificato un errore durante la rimozione del lockdown.", ephemeral: true });
        }
    }
});