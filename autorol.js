const { 
    Client, 
    GatewayIntentBits, 
    Partials
} = require('discord.js');

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessageReactions
    ],
    partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});


// Configurazione con ID canali, ruoli ed emoji
const reactionConfig = [
    { channelId: "1538985431851602030", roleId: "1527988853288341635", emoji: "🚓", text: "Reagisci con 🚓 per entrare nelle Forze dell'Ordine" },
    { channelId: "1538985498809335838", roleId: "1527990309257084998", emoji: "🪖", text: "Reagisci con 🪖 per entrare nell'Esercito" },
    { channelId: "1538985521286611005", roleId: "1527990756252581968", emoji: "🚒", text: "Reagisci con 🚒 per entrare nei Vigili del Fuoco" },
    { channelId: "1538985544829243412", roleId: "1527991083118628986", emoji: "🚑", text: "Reagisci con 🚑 per entrare nel Soccorso Sanitario" },
    { channelId: "1538985568841764885", roleId: "1527991552394268722", emoji: "🚌", text: "Reagisci con 🚌 per diventare Autista" },
    { channelId: "1538985619735183430", roleId: "1527991464897024030", emoji: "🧰", text: "Reagisci con 🧰 per diventare Meccanico" },
    { channelId: "1538985593554337913", roleId: "1527991554457997454", emoji: "🚚", text: "Reagisci con 🚚 per diventare Trasportatore" }
];

// Tabella dinamica per memorizzare l'ID del messaggio inviato dal bot
const activeReactionMessages = {};

client.once('clientReady', async () => {
    console.log("==================================================");
    console.log("[BARI ITALY RP] Bot Reaction Roles avviato!");
    console.log(`Connesso come: ${client.user.tag}`);
    console.log("==================================================");
});

// Comando per inviare i messaggi automaticamente nei canali
client.on('messageCreate', async message => {
    if (message.author.bot) return;
    if (!message.guild) return;

    if (message.content.toLowerCase() === '!vbrweov brg30fg3g gir') {
        if (!message.member.permissions.has('Administrator')) {
            return message.reply("❌ Non hai i permessi per usare questo comando.");
        }

        await message.delete().catch(() => {});
        message.channel.send("🔄 Invio dei messaggi di verifica ruoli nei rispettivi canali in corso...");

        for (const config of reactionConfig) {
            try {
                const channel = await client.channels.fetch(config.channelId);
                if (channel) {
                    const sentMsg = await channel.send(config.text);
                    await sentMsg.react(config.emoji);
                    
                    // Salviamo in memoria l'associazione tra il messaggio inviato e il ruolo
                    activeReactionMessages[sentMsg.id] = config.roleId;
                    console.log(`[INVIATO] Messaggio ${sentMsg.id} nel canale ${config.channelId}`);
                }
            } catch (err) {
                console.error(`Errore nell'invio del messaggio per il canale ${config.channelId}:`, err);
            }
        }
        console.log("Tutti i messaggi dei reaction roles sono stati inviati e memorizzati!");
    }
});

// --- Gestione Aggiunta Reazione (Assegnazione Ruolo) ---
client.on('messageReactionAdd', async (reaction, user) => {
    if (user.bot) return;
    if (reaction.partial) await reaction.fetch();
    if (reaction.message.partial) await reaction.message.fetch();

    const messageId = reaction.message.id;
    const roleId = activeReactionMessages[messageId];

    if (roleId) {
        const guild = reaction.message.guild;
        if (!guild) return;

        try {
            const member = await guild.members.fetch(user.id);
            if (member && !member.roles.cache.has(roleId)) {
                await member.roles.add(roleId);
                console.log(`[RUOLO AGGIUNTO] Ruolo ${roleId} dato a ${user.tag}`);
            }
        } catch (err) {
            console.error("Errore nell'aggiunta del ruolo:", err);
        }
    }
});

// --- Gestione Rimozione Reazione (Revoca Ruolo) ---
client.on('messageReactionRemove', async (reaction, user) => {
    if (user.bot) return;
    if (reaction.partial) await reaction.fetch();
    if (reaction.message.partial) await reaction.message.fetch();

    const messageId = reaction.message.id;
    const roleId = activeReactionMessages[messageId];

    if (roleId) {
        const guild = reaction.message.guild;
        if (!guild) return;

        try {
            const member = await guild.members.fetch(user.id);
            if (member && member.roles.cache.has(roleId)) {
                await member.roles.remove(roleId);
                console.log(`[RUOLO RIMOSSO] Ruolo ${roleId} tolto a ${user.tag}`);
            }
        } catch (err) {
            console.error("Errore nella rimozione del ruolo:", err);
        }
    }
});

client.login(TOKEN);