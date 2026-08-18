const { Client, GatewayIntentBits, Partials, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages
    ],
    partials: [Partials.Channel, Partials.Message, Partials.User, Partials.DirectMessage]
});


// ==========================================
// CONFIGURAZIONE ID CANALI E RUOLI (CITTADINANZA)
// ==========================================
const ID_CANALE_STAFF_CITT = "1527780724990677123";
const ID_CANALE_ESITO_CITT_APPROVATA = "1537124565690617888";
const ID_CANALE_ESITO_CITT_RIFIUTATA = "1527781010190766344";
const ID_RUOLO_ATTESA_CITT = "1527790035339051088";
const ID_RUOLO_CITTADINO = "1527781281851506808";
const ID_RUOLO_NOTIFICA_STAFF_CITT = "1527784890756759702";
const ID_RUOLO_DA_RIMUOVERE_CITT = "1527785136027078845";

// ==========================================
// MAPPE MEMORIA UTENTI
// ==========================================
const codiciFiscaliUtenti = new Map();
const datiCittadinanzaTemporanei = new Map();

// ==========================================
// FUNZIONE GENERAZIONE CODICE FISCALE UNIVOCO
// ==========================================
function generaCodiceFiscale(nomeCognome) {
    const pulito = nomeCognome.toUpperCase().replace(/[^A-Z]/g, '');
    let sigla = (pulito + "XXXXXX").slice(0, 6);
    let codice;
    do {
        codice = `${sigla}${Math.floor(1000 + Math.random() * 9000)}Z`;
    } while ([...codiciFiscaliUtenti.values()].includes(codice));
    return codice;
}

// ==========================================
// EVENTO: AVVIO DEL BOT
// ==========================================
client.once('ready', () => {
    console.log(`========================================`);
    console.log(`[BARI ITALY RP] Bot Cittadinanza avviato!`);
    console.log(`Logged in as: ${client.user.tag}`);
    console.log(`========================================`);
});

// ==========================================
// GESTIONE MESSAGGI (COMANDI)
// ==========================================
client.on('messageCreate', async message => {
    if (message.author.bot) return;

    if (message.content === '!setmodulo') {
        const embed = new EmbedBuilder()
            .setColor(0x00D26A)
            .setTitle("🇮🇹 BARI ITALY RP — UFFICIO CITTADINANZA")
            .setDescription(
                "Benvenuto nel portale ufficiale per l'immigrazione a **Bari Italy RP**!\n\n" +
                "Vuoi entrare a far parte della nostra splendida città, trovare un lavoro, comprare una casa e vivere la tua vita roleplay?\n\n" +
                "✨ **Clicca sul pulsante qui sotto per compilare il modulo ufficiale di cittadinanza!**"
            )
            .setImage("https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=1000&auto=format&fit=crop")
            .setFooter({ text: "BARI ITALY RP IT • Compila con attenzione i campi richiesti" });
        
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('apri_modulo_cittadinanza')
                .setLabel('Compila Modulo Cittadinanza')
                .setStyle(ButtonStyle.Success)
                .setEmoji('📝')
        );
        await message.channel.send({ embeds: [embed], components: [row] });
        return;
    }
});

// ==========================================
// GESTIONE INTERAZIONI (BOTTONI, MODALI)
// ==========================================
client.on('interactionCreate', async interaction => {
    
    // --- APERTURA MODALE CITTADINANZA (CON CONTROLLO RUOLO CITTADINO) ---
    if (interaction.isButton() && interaction.customId === 'apri_modulo_cittadinanza') {
        const member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
        
        if (member && member.roles.cache.has(ID_RUOLO_CITTADINO)) {
            return interaction.reply({ content: "❌ Possiedi già il ruolo di cittadino, non puoi rifare la richiesta di cittadinanza!", ephemeral: true });
        }

        const modal = new ModalBuilder()
            .setCustomId('modal_cittadinanza_invio')
            .setTitle('🏛️ Modulo Richiesta Cittadinanza');

        const inputUsername = new TextInputBuilder()
            .setCustomId('input_username')
            .setLabel('Username (es. nomeroblox123)')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('nomeroblox123')
            .setRequired(true);

        const inputDataNascita = new TextInputBuilder()
            .setCustomId('input_datanascita')
            .setLabel('Data di Nascita (es. 15/05/2000)')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('15/05/2000')
            .setRequired(true);

        const inputNomeCognome = new TextInputBuilder()
            .setCustomId('input_nomecognome')
            .setLabel('Nome e Cognome RP')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('Mario Rossi')
            .setRequired(true);

        const inputGenere = new TextInputBuilder()
            .setCustomId('input_genere')
            .setLabel('Genere (Maschio / Femmina / Altro)')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('Maschio / Femmina / Altro')
            .setRequired(true);

        const inputNazionalita = new TextInputBuilder()
            .setCustomId('input_nazionalita')
            .setLabel('Nazionalità')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('Italiana')
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(inputUsername),
            new ActionRowBuilder().addComponents(inputDataNascita),
            new ActionRowBuilder().addComponents(inputNomeCognome),
            new ActionRowBuilder().addComponents(inputGenere),
            new ActionRowBuilder().addComponents(inputNazionalita)
        );

        await interaction.showModal(modal);
    }

    // --- INVIO MODALE CITTADINANZA AL CANALE STAFF + RUOLO ATTESA ---
    if (interaction.isModalSubmit() && interaction.customId === 'modal_cittadinanza_invio') {
        const username = interaction.fields.getTextInputValue('input_username');
        const dataNascita = interaction.fields.getTextInputValue('input_datanascita');
        const nomeCognome = interaction.fields.getTextInputValue('input_nomecognome');
        const genere = interaction.fields.getTextInputValue('input_genere');
        const nazionalita = interaction.fields.getTextInputValue('input_nazionalita');

        const codiceFiscale = generaCodiceFiscale(nomeCognome);
        codiciFiscaliUtenti.set(interaction.user.id, codiceFiscale);

        const member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
        if (member) {
            await member.roles.add(ID_RUOLO_ATTESA_CITT).catch(() => {});
        }

        try {
            const canaleStaffCitt = await client.channels.fetch(ID_CANALE_STAFF_CITT);

            const embedStaff = new EmbedBuilder()
                .setColor(0x00D26A)
                .setTitle("🏛️ NUOVA RICHIESTA CITTADINANZA")
                .addFields(
                    { name: "👤 Richiedente", value: `<@${interaction.user.id}>`, inline: true },
                    { name: "🎮 Username", value: username, inline: true },
                    { name: "🏷️ Nome e Cognome RP", value: nomeCognome, inline: true },
                    { name: "📅 Data di Nascita", value: dataNascita, inline: true },
                    { name: "🚻 Genere", value: genere, inline: true },
                    { name: "🌍 Nazionalità", value: nazionalita, inline: true },
                    { name: "🆔 Codice Fiscale Generato", value: `\`${codiceFiscale}\``, inline: false }
                );

            const rowStaff = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId(`accettacitt_${interaction.user.id}`).setLabel('Approva Cittadinanza').setStyle(ButtonStyle.Success),
                new ButtonBuilder().setCustomId(`rifiutacitt_${interaction.user.id}`).setLabel('Rifiuta Cittadinanza').setStyle(ButtonStyle.Danger)
            );

            datiCittadinanzaTemporanei.set(interaction.user.id, {
                username,
                dataNascita,
                nomeCognome,
                genere,
                nazionalita,
                codiceFiscale
            });

            await canaleStaffCitt.send({ content: `<@&${ID_RUOLO_NOTIFICA_STAFF_CITT}>`, embeds: [embedStaff], components: [rowStaff] });
            await interaction.reply({ content: `✅ **Modulo inviato con successo!** Il tuo codice fiscale provvisorio è \`${codiceFiscale}\`. La tua richiesta è stata inoltrata allo staff e ti è stato assegnato il ruolo di attesa.`, ephemeral: true });
        } catch (err) {
            console.error("Errore nell'invio del modulo cittadinanza allo staff:", err);
            await interaction.reply({ content: "❌ Si è verificato un errore durante l'invio del modulo.", ephemeral: true });
        }
    }

    // --- MODALE RIFIUTO CITTADINANZA ---
    if (interaction.isModalSubmit() && interaction.customId.startsWith('modal_rifiuto_citt_')) {
        const userId = interaction.customId.replace('modal_rifiuto_citt_', '');
        const motivoRifiuto = interaction.fields.getTextInputValue('input_motivo_rifiuto_citt');

        const dati = datiCittadinanzaTemporanei.get(userId) || {
            username: "N/A",
            dataNascita: "N/A",
            nomeCognome: "N/A",
            genere: "N/A",
            nazionalita: "N/A",
            codiceFiscale: "N/A"
        };

        const member = await interaction.guild.members.fetch(userId).catch(() => null);
        if (!member) {
            return interaction.reply({ content: "❌ Utente non trovato nel server.", ephemeral: true });
        }

        await member.roles.remove(ID_RUOLO_ATTESA_CITT).catch(() => {});
        const canaleEsito = await client.channels.fetch(ID_CANALE_ESITO_CITT_RIFIUTATA);

        const embedEsito = new EmbedBuilder()
            .setColor(0xED4245)
            .setTitle("❌ CITTADINANZA — RIFIUTATA")
            .setDescription(
                `**Candidato:** <@${userId}>\n\n` +
                `🎮 **Username:** ${dati.username}\n` +
                `🏷️ **Nome e Cognome RP:** ${dati.nomeCognome}\n` +
                `📅 **Data di Nascita:** ${dati.dataNascita}\n` +
                `🚻 **Genere:** ${dati.genere}\n` +
                `🌍 **Nazionalità:** ${dati.nazionalita}\n` +
                `🆔 **Codice Fiscale:** \`${dati.codiceFiscale}\`\n\n` +
                `📝 **Esito & Staff**\n` +
                `❌ **RESPINTO**\n` +
                `Motivazione: ${motivoRifiuto}\n` +
                `Richiesta rifiutata da <@${interaction.user.id}>`
            );

        await canaleEsito.send({ embeds: [embedEsito] });
        await interaction.message.delete().catch(() => {});
        await interaction.reply({ content: "❌ Richiesta rifiutata con successo.", ephemeral: true });

        try {
            const embedDM = new EmbedBuilder()
                .setColor(0xED4245)
                .setTitle("🏛️ BARI ITALY RP — NOTIFICA ESITO CITTADINANZA 🏛️")
                .setDescription(
                    `❌ **CI DISPIACE, LA TUA RICHIESTA DI CITTADINANZA È STATA RESPINTA!** ❌\n\n` +
                    `Salve <@${userId}>, il tuo modulo di cittadinanza è stato revisionato ma purtroppo non è stato accettato dallo staff.\n\n` +
                    `📌 **ESITO: RESPINTO** 🔴\n` +
                    `🎖️ **MOTIVAZIONE:** ${motivoRifiuto}\n\n` +
                    `Potrai ripresentare una nuova istanza correggendo i dettagli in un secondo momento. Buon proseguimento!`
                )
                .setTimestamp()
                .setFooter({ text: "Bari Italy RP • Ufficio Immigrazione" });

            await member.send({ embeds: [embedDM] });
        } catch (e) {}
    }

    // ==========================================
    // GESTIONE BOTTONI STAFF (APPROVA / RIFIUTA CITTADINANZA)
    // ==========================================
    if (interaction.isButton()) {
        const parts = interaction.customId.split('_');
        const azione = parts[0];
        const userId = parts[1];

        if (azione === 'accettacitt') {
            const dati = datiCittadinanzaTemporanei.get(userId) || {
                username: "N/A",
                dataNascita: "N/A",
                nomeCognome: "N/A",
                genere: "N/A",
                nazionalita: "N/A",
                codiceFiscale: codiciFiscaliUtenti.get(userId) || "Non disponibile"
            };

            const member = await interaction.guild.members.fetch(userId).catch(() => null);
            if (!member) {
                return interaction.reply({ content: "❌ Utente non trovato nel server.", ephemeral: true });
            }

            await member.roles.remove(ID_RUOLO_ATTESA_CITT).catch(() => {});
            await member.roles.add(ID_RUOLO_CITTADINO).catch(() => {});
            await member.roles.remove(ID_RUOLO_DA_RIMUOVERE_CITT).catch(() => {}); // Rimuove il ruolo richiesto
            const canaleEsito = await client.channels.fetch(ID_CANALE_ESITO_CITT_APPROVATA);
            
            const embedEsito = new EmbedBuilder()
                .setColor(0x00D26A)
                .setTitle("✅ CITTADINANZA — APPROVATA")
                .setDescription(
                    `**Candidato:** <@${userId}>\n\n` +
                    `🎮 **Username:** ${dati.username}\n` +
                    `🏷️ **Nome e Cognome RP:** ${dati.nomeCognome}\n` +
                    `📅 **Data di Nascita:** ${dati.dataNascita}\n` +
                    `🚻 **Genere:** ${dati.genere}\n` +
                    `🌍 **Nazionalità:** ${dati.nazionalita}\n` +
                    `🆔 **Codice Fiscale Ufficiale:** \`${dati.codiceFiscale}\`\n\n` +
                    `📝 **Esito & Staff**\n` +
                    `✅ **APPROVATO**\n` +
                    `Richiesta accettata da <@${interaction.user.id}>`
                );

            await canaleEsito.send({ embeds: [embedEsito] });
            await interaction.message.delete().catch(() => {});
            await interaction.reply({ content: "✅ Richiesta approvata con successo.", ephemeral: true });
            
            try {
                const embedDM = new EmbedBuilder()
                    .setColor(0x00D26A)
                    .setTitle("🏛️ BARI ITALY RP — NOTIFICA ESITO CITTADINANZA 🏛️")
                    .setDescription(
                        `✅ **CONGRATULAZIONI, LA TUA CITTADINANZA È STATA APPROVATA!** ✅\n\n` +
                        `Salve <@${userId}>, il tuo modulo di cittadinanza è stato accettato con successo.\n\n` +
                        `📌 **ESITO: APPROVATO** 🟢\n` +
                        `🆔 **Codice Fiscale Ufficiale:** \`${dati.codiceFiscale}\`\n\n` +
                        `Da questo momento sei ufficialmente un cittadino di Bari Italy RP. Buon divertimento!`
                    )
                    .setTimestamp()
                    .setFooter({ text: "Bari Italy RP • Ufficio Immigrazione" });

                await member.send({ embeds: [embedDM] });
            } catch (e) {}

        }

        if (azione === 'rifiutacitt') {
            const modal = new ModalBuilder()
                .setCustomId(`modal_rifiuto_citt_${userId}`)
                .setTitle('Motivazione Rifiuto Cittadinanza');

            const inputMotivoRifiuto = new TextInputBuilder()
                .setCustomId('input_motivo_rifiuto_citt')
                .setLabel('Inserisci il motivo del rifiuto:')
                .setStyle(TextInputStyle.Paragraph)
                .setRequired(true);

            modal.addComponents(new ActionRowBuilder().addComponents(inputMotivoRifiuto));
            await interaction.showModal(modal);
        }
    }
});

// ==========================================
// CONFIGURAZIONE ID CANALI E RUOLI (PATENTE)
// ==========================================
const ID_CANALE_STAFF_PAT = "1527795866612531201";
const ID_CANALE_ESITO_PAT_APPROVATA = "1537125272921313431";
const ID_CANALE_ESITO_PAT_RIFIUTATA = "1527796433577705752";
const ID_RUOLO_ATTESA_PAT = "1527795409379004587";
const ID_RUOLO_PATENTE = "1527794773644021902";
const ID_RUOLO_NOTIFICA_STAFF_PAT = "1527795081665319012";

const sessioniPatente = new Map();
const datiPatenteTemporanei = new Map();

const domandePatente = [
    "1/12. Hai almeno 18 anni in città (RP)?",
    "2/12. Cosa devi fare se vedi un pedone che attraversa sulle strisce?",
    "3/12. Si può sorpassare un'auto ferma davanti alle strisce pedonali?",
    "4/12. È permesso fare gare o corse clandestine in città?",
    "5/12. È obbligatorio mettere la cintura di sicurezza mentre guidi?",
    "6/12. Cosa bisogna fare quando il semaforo diventa giallo?",
    "7/12. Quando devi accendere i fari anabbaglianti?",
    "8/12. Si può parcheggiare davanti a un passo carrabile o sui marciapiedi?",
    "9/12. Qual è il limite massimo di velocità nei centri abitati?",
    "10/12. Cosa devi fare se arriva un'ambulanza o la polizia con la sirena attiva?",
    "11/12. Chi ha la precedenza a un incrocio senza segnali?",
    "12/12. Confermi che le risposte date sono veritiere e vuoi inviare il modulo?"
];

// ==========================================
// GESTIONE MESSAGGI (COMANDI & DM PATENTE)
// ==========================================
client.on('messageCreate', async message => {
    if (message.author.bot) return;

    if (message.content === '!setpatente') {
        const embed = new EmbedBuilder()
            .setColor(0x3498DB)
            .setTitle("🚗 BARI ITALY RP — SCUOLA GUIDA")
            .setDescription(
                "Benvenuto alla scuola guida di **Bari Italy RP**!\n\n" +
                "Vuoi prendere la Patente di Guida per circolare e comprare auto?\n\n" +
                "✨ **Clicca sul pulsante qui sotto per fare l'esame nei tuoi Messaggi Privati (DM)!**"
            )
            .setImage("https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=1000&auto=format&fit=crop");
        
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('start_esame_pat').setLabel('Inizia Esame Patente').setStyle(ButtonStyle.Primary).setEmoji('🚗')
        );
        await message.channel.send({ embeds: [embed], components: [row] });
        return;
    }

    if (message.content.startsWith('!multa')) {
        const args = message.content.slice(7).trim().split(/ +/);
        const utenteMenzione = message.mentions.users.first();
        const importo = args[1];
        const motivazione = args.slice(2).join(' ');

        if (!utenteMenzione || !importo || !motivazione) {
            return message.reply("❌ **Uso corretto del comando:** `!multa @utente [importo] [motivazione]`");
        }

        const embedMulta = new EmbedBuilder()
            .setColor(0xE74C3C)
            .setTitle("🚨 BARI ITALY RP — VERBALE DI SANZIONE")
            .setDescription(
                `--------------------------------------------------\n` +
                `👮 **ORGANI DI POLIZIA • NOTIFICA SANZIONE** 👮\n` +
                `--------------------------------------------------\n` +
                `👤 **Soggetto Sanzionato:** <@${utenteMenzione.id}>\n` +
                `💰 **Importo della Multa:** \`€${importo}\`\n` +
                `📄 **Motivazione:** ${motivazione}\n\n` +
                `La sanzione è stata emessa da <@${message.author.id}>.\n` +
                `--------------------------------------------------`
            )
            .setTimestamp()
            .setFooter({ text: "Bari Italy RP • Forze dell'Ordine" });

        await message.channel.send({ embeds: [embedMulta] });
        return;
    }

    if (!message.guild) {
        if (!sessioniPatente.has(message.author.id)) return;

        const sessione = sessioniPatente.get(message.author.id);
        sessione.risposte.push(message.content);
        sessione.step++;

        if (sessione.step < domandePatente.length) {
            await message.author.send(`**Domanda ${sessione.step + 1} di ${domandePatente.length}:**\n${domandePatente[sessione.step]}`);
        } else {
            sessioniPatente.delete(message.author.id);

            try {
                const canaleStaff = await client.channels.fetch(ID_CANALE_STAFF_PAT);
                
                const descrizioneCompleta = sessione.risposte.map((r, i) => `• **${domandePatente[i]}**\n↳ ${r}`).join('\n\n');
                
                const embedStaff = new EmbedBuilder()
                    .setColor(0x3498DB)
                    .setTitle("🚗 NUOVO ESAME PATENTE COMPLETATO")
                    .setDescription(
                        `**Candidato:** <@${message.author.id}>\n\n` +
                        `${descrizioneCompleta}`
                    )
                    .setFooter({ text: "Bari Italy RP • Motorizzazione Civile Ufficiale" });
                
                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId(`approvapat_${message.author.id}`).setLabel("Approva Patente").setStyle(ButtonStyle.Success),
                    new ButtonBuilder().setCustomId(`rifiutapat_${message.author.id}`).setLabel("Rifiuta Patente").setStyle(ButtonStyle.Danger)
                );
                
                datiPatenteTemporanei.set(message.author.id, { 
                    risposte: sessione.risposte,
                    domande: domandePatente 
                });

                await canaleStaff.send({ content: `<@&${ID_RUOLO_NOTIFICA_STAFF_PAT}>`, embeds: [embedStaff], components: [row] });
                await message.author.send("✅ **Esame completato!** Le tue risposte sono state inviate allo staff.");
            } catch (err) {
                console.error("Errore invio esame:", err);
                await message.author.send("❌ Errore nell'invio dell'esame.");
            }
        }
    }
});

// ==========================================
// GESTIONE INTERAZIONI (BOTTONI E MODALI)
// ==========================================
client.on('interactionCreate', async interaction => {

    if (interaction.isButton() && interaction.customId === 'start_esame_pat') {
        await interaction.deferReply({ ephemeral: true });
        const member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
        
        if (!member) return interaction.editReply({ content: "❌ Utente non trovato." });
        if (member.roles.cache.has(ID_RUOLO_PATENTE)) return interaction.editReply({ content: "❌ Hai già la patente!" });
        if (sessioniPatente.has(interaction.user.id)) return interaction.editReply({ content: "⚠️ Hai già un esame in corso nei messaggi privati!" });
        
        sessioniPatente.set(interaction.user.id, { step: 0, risposte: [] });
        await member.roles.add(ID_RUOLO_ATTESA_PAT).catch(() => {});
        
        try {
            await interaction.user.send(
                `🚗 **ESAME PATENTE — BARI ITALY RP** 🚗\n\n` +
                `Rispondi alle ${domandePatente.length} domande inviando un messaggio alla volta qui sotto.\n\n` +
                `**Domanda 1 di ${domandePatente.length}:**\n${domandePatente[0]}`
            );
            await interaction.editReply({ content: "✅ **Esame avviato!** Controlla i tuoi Messaggi Privati (DM)." });
        } catch (e) {
            sessioniPatente.delete(interaction.user.id);
            await member.roles.remove(ID_RUOLO_ATTESA_PAT).catch(() => {});
            await interaction.editReply({ content: "❌ Attiva i messaggi privati (DM) per fare l'esame!" });
        }
    }

    // Modale Rifiuto Patente
    if (interaction.isModalSubmit() && interaction.customId.startsWith('modal_rifiuto_pat_')) {
        const userId = interaction.customId.replace('modal_rifiuto_pat_', '');
        const motivoRifiuto = interaction.fields.getTextInputValue('input_motivo_rifiuto_pat');

        const member = await interaction.guild.members.fetch(userId).catch(() => null);
        if (!member) return interaction.reply({ content: "❌ Utente non trovato.", ephemeral: true });

        await member.roles.remove(ID_RUOLO_ATTESA_PAT).catch(() => {});
        
        const canaleEsito = await client.channels.fetch(ID_CANALE_ESITO_PAT_RIFIUTATA);
        const dati = datiPatenteTemporanei.get(userId);

        let testoCanalePubblico = `📋 **Riepilogo risposte fornite:**\n\n`;
        if (dati && dati.risposte && dati.domande) {
            testoCanalePubblico += dati.domande.map((d, i) => `• **${d}**\n↳ ${dati.risposte[i] || 'N/D'}`).join('\n\n');
        }
        testoCanalePubblico += `\n\n--------------------------------------------------\n✨ Richiesta patente rifiutata da <@${interaction.user.id}>`;

        const embedCanalePubblico = new EmbedBuilder()
            .setColor(0xED4245)
            .setDescription(testoCanalePubblico);

        await canaleEsito.send({ embeds: [embedCanalePubblico] });
        await interaction.message.delete().catch(() => {});
        await interaction.reply({ content: "❌ Esame rifiutato con successo.", ephemeral: true });

        const testoDm = 
            `--------------------------------------------------\n` +
            `🚗 **MOTORIZZAZIONE DI BARI RP — NOTIFICA ESITO** 🚗\n` +
            `--------------------------------------------------\n` +
            `❌ **CI DISPIACE, NON HAI SUPERATO L'ESAME!** ❌\n\n` +
            `Salve <@${userId}>, il tuo modulo per la Patente di Guida è stato revisionato dallo Staff ma purtroppo non è stato approvato.\n\n` +
            `📌 **ESITO:** RESPINTO 🔴\n` +
            `🎖️ **MOTIVAZIONE:** ${motivoRifiuto}\n\n` +
            `Ti invitiamo a studiare nuovamente e a riprovare l'esame.\n` +
            `--------------------------------------------------\n` +
            `✨ Richiesta patente rifiutata da <@${interaction.user.id}>`;

        await member.send(testoDm).catch(() => {});
    }

    if (interaction.isButton()) {
        const [azione, userId] = interaction.customId.split('_');

        if (azione === 'approvapat') {
            await interaction.deferReply({ ephemeral: true });
            const member = await interaction.guild.members.fetch(userId).catch(() => null);
            if (!member) return interaction.editReply({ content: "❌ Utente non trovato." });

            await member.roles.remove(ID_RUOLO_ATTESA_PAT).catch(() => {});
            await member.roles.add(ID_RUOLO_PATENTE).catch(() => {});
            
            const canaleEsito = await client.channels.fetch(ID_CANALE_ESITO_PAT_APPROVATA);
            const dati = datiPatenteTemporanei.get(userId);

            let testoCanalePubblico = `📋 **Riepilogo risposte fornite:**\n\n`;
            if (dati && dati.risposte && dati.domande) {
                testoCanalePubblico += dati.domande.map((d, i) => `• **${d}**\n↳ ${dati.risposte[i] || 'N/D'}`).join('\n\n');
            }
            testoCanalePubblico += `\n\n--------------------------------------------------\n✨ Richiesta patente accettata da <@${interaction.user.id}>`;

            const embedCanalePubblico = new EmbedBuilder()
                .setColor(0x00D26A)
                .setDescription(testoCanalePubblico);

            await canaleEsito.send({ embeds: [embedCanalePubblico] });
            await interaction.message.delete().catch(() => {});
            await interaction.editReply({ content: "✅ Patente approvata con successo!" });

            const testoDm = 
                `--------------------------------------------------\n` +
                `🚗 **MOTORIZZAZIONE DI BARI RP — NOTIFICA ESITO** 🚗\n` +
                `--------------------------------------------------\n` +
                `🌟 **COMPLIMENTI, HAI SUPERATO L'ESAME!** 🌟\n\n` +
                `Salve <@${userId}>, il tuo modulo per la Patente di Guida è stato revisionato con successo dallo Staff. Ti sono stati accreditati **20 punti** sulla patente.\n\n` +
                `📌 **ESITO:** PROMOSSO 🟢\n` +
                `🎖️ **STATO:** Ti è stato assegnato il ruolo automobilista nel server.\n\n` +
                `Da questo momento sei autorizzato a circolare liberamente e ad acquistare i tuoi veicoli personali. Ricorda di rispettare sempre i limiti di velocità e i semafori per evitare sanzioni!\n\n` +
                `Buon viaggio sulle strade di Bari RP! 🛣️\n` +
                `--------------------------------------------------\n` +
                `✨ Richiesta patente accettata da <@${interaction.user.id}>`;

            await member.send(testoDm).catch(() => {});
        }

        if (azione === 'rifiutapat') {
            const modal = new ModalBuilder()
                .setCustomId(`modal_rifiuto_pat_${userId}`)
                .setTitle('Motivazione Rifiuto Patente');

            const inputMotivoRifiuto = new TextInputBuilder()
                .setCustomId('input_motivo_rifiuto_pat')
                .setLabel('Inserisci il motivo della bocciatura:')
                .setStyle(TextInputStyle.Paragraph)
                .setRequired(true);

            modal.addComponents(new ActionRowBuilder().addComponents(inputMotivoRifiuto));
            await interaction.showModal(modal);
        }
    }
});


client.login(process.env.DISCORD_TOKEN);