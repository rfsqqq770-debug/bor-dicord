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
const ID_RUOLO_AUTORIZZATO = "1528164556432474112"; // Ruolo richiesto per SSU e SSD

client.once('clientReady', async () => {
    console.log("==================================================");
    console.log("[BARI ITALY RP] Bot SSU/SSD avviato con successo!");
    console.log(`Connesso come: ${client.user.tag}`);
    console.log("==================================================");
});

client.on('messageCreate', async message => {
    if (message.author.bot) return;
    if (!message.guild) return;

    // Comando !ssu (Server Start Up)
    if (message.content.toLowerCase() === '!ssu') {
        if (!message.member.roles.cache.has(ID_RUOLO_AUTORIZZATO)) {
            return message.reply({ 
                content: "❌ Non sei autorizzato a utilizzare questo comando." 
            }).catch(() => {});
        }

        // Pulisce tutti i messaggi precedenti nel canale
        try {
            let fetched;
            do {
                fetched = await message.channel.messages.fetch({ limit: 100 });
                if (fetched.size > 0) {
                    await message.channel.bulkDelete(fetched, true);
                }
            } while (fetched.size >= 2);
        } catch (err) {
            console.error("Errore durante la pulizia dei messaggi:", err);
        }

        const codiceRoblox = "1781jdxs";
        const linkRoblox = `https://www.roblox.com/share?v=v2&code=${codiceRoblox}&type=server`;
        const nomeUtente = message.member.displayName;
        const avatarUtente = message.author.displayAvatarURL({ dynamic: true });

        const embedSSU = new EmbedBuilder()
            .setColor(0x2ECC71)
            .setAuthor({ 
                name: `Avviato da ${nomeUtente}`, 
                iconURL: avatarUtente 
            })
            .setTitle("🟢 Server Start Up — SSU")
            .setDescription(
                `--------------------------------------------------\n` +
                `- \n` +
                `▶️ **La sessione di gioco è ufficialmente aperta!**\n` +
                `--------------------------------------------------\n` +
                `- \n` +
                `📌 **Il server è ora attivo e operativo.**\n` +
                `🔗 **Collegati subito:**\n` +
                `[Clicca qui per entrare](${linkRoblox})\n` +
                `🔢 **Codice Stanza:** \`${codiceRoblox}\`\n` +
                `--------------------------------------------------\n` +
                `- \n` +
                `⚡ **Stato: ONLINE 🔥**`
            )
            .setImage("https://media.discordapp.net/attachments/1445040780417962054/1525178653053550642/Screenshot_2026-04-22_180014.png?ex=6a5bab4f&is=6a5a59cf&hm=5d7b2ef35eee6d1d5e9be10c9bd99502b1ec26e9de62a8d7a60f7666ba0dc7d6&=&format=webp&quality=lossless&width=1850&height=600")
            .setFooter({ text: "Bari Italy RP • Gestione Server", iconURL: message.guild.iconURL() })
            .setTimestamp();

        await message.channel.send({ content: "@everyone", embeds: [embedSSU] });
    }

    // Comando !ssd (Server Shut Down)
    if (message.content.toLowerCase() === '!ssd') {
        if (!message.member.roles.cache.has(ID_RUOLO_AUTORIZZATO)) {
            return message.reply({ 
                content: "❌ Non sei autorizzato a utilizzare questo comando." 
            }).catch(() => {});
        }

        // Pulisce tutti i messaggi precedenti nel canale
        try {
            let fetched;
            do {
                fetched = await message.channel.messages.fetch({ limit: 100 });
                if (fetched.size > 0) {
                    await message.channel.bulkDelete(fetched, true);
                }
            } while (fetched.size >= 2);
        } catch (err) {
            console.error("Errore durante la pulizia dei messaggi:", err);
        }

        const nomeUtente = message.member.displayName;
        const avatarUtente = message.author.displayAvatarURL({ dynamic: true });

        const embedSSD = new EmbedBuilder()
            .setColor(0xE74C3C)
            .setAuthor({ 
                name: `Chiuso da ${nomeUtente}`, 
                iconURL: avatarUtente 
            })
            .setTitle("🔴 Server Shut Down — SSD")
            .setDescription(
                `--------------------------------------------------\n` +
                `- \n` +
                `⏸️ **L'attività di gioco è giunta al termine.**\n` +
                `--------------------------------------------------\n` +
                `- \n` +
                `📌 **Il server non è più attivo.**\n` +
                `➡️ **SOON** Restate sintonizzati e preparatevi per il prossimo SSU!\n` +
                `--------------------------------------------------\n` +
                `- \n` +
                `⚡ **Stato:** **OFFLINE** 💤`
            )
            .setImage("https://media.discordapp.net/attachments/1445040780417962054/1525179625117057225/ChatGPT_Image_22_apr_2026_18_02_05.png?ex=6a5c54f7&is=6a5b0377&hm=561366033da5f57cab15f4b21e43213228c1912c6cbda8b656d4ce3667065da1&=&format=webp&quality=lossless&width=1850&height=616")
            .setFooter({ text: "Bari Italy RP • Gestione Server", iconURL: message.guild.iconURL() })
            .setTimestamp();

        await message.channel.send({ content: "@everyone", embeds: [embedSSD] });
    }
});

client.login(TOKEN);