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
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Message, Partials.Channel, Partials.GuildMember]
});


client.once('clientReady', () => {
    console.log("==================================================");
    console.log("[BARI ITALY RP] Nuovo Bot Avviato Correttamente!");
    console.log(`Connesso come: ${client.user.tag}`);
    console.log("==================================================");
});

client.on('messageCreate', async message => {
    if (message.author.bot) return;
    if (!message.guild) return;

    const content = message.content.trim();

    // Controlla il nuovo comando esatto
    if (content.toLowerCase().startsWith('!vfn0rwefg we0fghw0ignrweokgnrweoign reig nre0ig jregj nre0g')) {
        // Estrae il messaggio che vuoi mandare dopo il comando
        const messaggioDaMandare = content.slice('!vfn0rwefg we0fghw0ignrweokgnrweoign reig nre0ig jregj nre0g'.length).trim();

        if (!messaggioDaMandare) {
            return message.reply("⚠️ Devi scrivere anche il messaggio che vuoi far mandare al bot dopo il comando!");
        }

        try {
            // Invia il messaggio nello stesso canale in cui hai digitato il comando
            await message.channel.send(messaggioDaMandare);

            // Cancella il tuo messaggio con il comando per pulire la chat
            await message.delete().catch(() => {});
        } catch (err) {
            console.error("Errore nell'invio del messaggio:", err);
        }
    }
});

client.login(TOKEN);