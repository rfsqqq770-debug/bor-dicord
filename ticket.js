const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    SlashCommandBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    StringSelectMenuBuilder, 
    ChannelType, 
    PermissionsBitField, 
    REST, 
    Routes 
} = require('discord.js');

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ] 
});

const CLIENT_ID = "1536456819315310713";
const ID_CANALE_ANAGRAFICA = "1537124565690617888";
const ID_CANALE_REGISTRO_ARRESTI = "1527321412191256708";
const ID_CANALE_REGISTRO_MULTE = "1527321412191256708"; 
const ID_CANALE_TRANSCRIPT = "1538138911820357683";
const ID_CANALE_RECENSIONI = "1527314267265695847";
const ID_CATEGORIA_TICKET = "1536693227950837780";
const ID_RUOLO_AUTORIZZATO = "1529412784880881764";
const ID_RUOLO_STAFF_TICKET = "1527996271514747061";
const ID_RUOLO_RECENSIONI_NOTIFICA = "1532723678184476673";

// ID Ruoli Patente e Ritiri
const RUOLO_PATENTE_ATTIVA = "1538119072196333728";
const RUOLO_RITIRO_1 = "1538118949861064724";
const RUOLO_RITIRO_2 = "1538118966969376841";
const RUOLO_RITIRO_3 = "1538118982677168220";

// Ruoli per il rifacimento / fine punti
const RUOLO_FINE_PUNTI = "1527794773644021902";
const RUOLO_RIFACIMENTO_1 = "1537197029229338805";
const RUOLO_RIFACIMENTO_2 = "1537197079724691496";
const RUOLO_RIFACIMENTO_3 = "1537197029229338805";

const puntiUtenti = new Map(); 
const conteggioRitiriPatente = new Map();
const conteggioRifacimenti = new Map();

const listaViolazioni = [
    { name: "N°9 BIS | Organizzazione o partecipazione a competizioni in velocità con veicoli a motore", value: "N°9 BIS | Partecipazione a corse clandestine", punti: 8 },
    { name: "N°79 | Veicolo non idoneo alla circolazione (veicolo fumante ecc.)", value: "N°79 | Veicolo non idoneo alla circolazione", punti: 3 },
    { name: "N°100 | Veicolo munito di targa rimossa, non propria o contraffatta", value: "N°100 | Targa rimossa o contraffatta", punti: 10 },
    { name: "N°116 | Guida senza patente", value: "N°116 | Guida senza patente", punti: 20, specialeSenzaPatente: true },
    { name: "N°141 | Guida pericolosa (comprende derapate, sgommate)", value: "N°141 | Guida pericolosa", punti: 5 },
    { name: "N°142 | Eccesso di velocità", value: "N°142 | Eccesso di velocità", punti: 6 },
    { name: "N°143 | Guida contromano", value: "N°143 | Guida contromano", punti: 6 },
    { name: "N°145 | Mancata precedenza (stop non rispettato ecc.)", value: "N°145 | Mancata precedenza", punti: 5 },
    { name: "N°146 | Mancato stop al rosso", value: "N°146 | Mancato stop al semaforo rosso", punti: 6 },
    { name: "N°148 | Sorpasso doppia linea continua", value: "N°148 | Sorpasso vietato / doppia linea", punti: 5 },
    { name: "N°154 | Inversione di marcia", value: "N°154 | Inversione di marcia pericolosa", punti: 4 },
    { name: "N°156 | Abuso del clacson", value: "N°156 | Abuso del clacson", punti: 2 },
    { name: "N°158 | Divieto di fermata e sosta dei veicoli", value: "N°158 | Divieto di sosta o fermata", punti: 2 },
    { name: "N°186 | Guida in stato di ebbrezza", value: "N°186 | Guida in stato di ebbrezza", punti: 15 },
    { name: "N°193 | Obbligo dell'assicurazione di responsabilità civile", value: "N°193 | Circolazione senza assicurazione", punti: 10 }
];

const commands = [
    new SlashCommandBuilder()
        .setName('arresto')
        .setDescription('Emetti un verbale di arresto ufficiale per un cittadino')
        .addUserOption(option => 
            option.setName('utente')
                .setDescription('Utente arrestato')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('reparto')
                .setDescription('Seleziona il tuo reparto di appartenenza')
                .setRequired(true)
                .addChoices(
                    { name: 'Carabinieri', value: 'Carabinieri' },
                    { name: 'Militarie', value: 'Militarie' },
                    { name: 'Altro', value: 'Altro' }
                ))
        .addStringOption(option => 
            option.setName('motivazione')
                .setDescription('Motivazione principale dell\'arresto')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('verbale')
                .setDescription('Dettagli e svolgimento dell\'accaduto')
                .setRequired(true)),

    new SlashCommandBuilder()
        .setName('multa')
        .setDescription('Emetti un verbale di sanzione ufficiale a un cittadino')
        .addUserOption(option => 
            option.setName('utente')
                .setDescription('Utente da multare')
                .setRequired(true))
        .addIntegerOption(option => 
            option.setName('soldi')
                .setDescription('Valore della sanzione in euro (€)')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('luogo')
                .setDescription('Luogo in cui è avvenuta l\'infrazione')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('dettagli-accaduto')
                .setDescription('Dettagli o descrizione dell\'accaduto')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('violazione')
                .setDescription('Seleziona la violazione dal registro')
                .setRequired(true)),

    new SlashCommandBuilder()
        .setName('recensione-staff')
        .setDescription('Invia una recensione ufficiale per un membro dello staff')
        .addUserOption(option => 
            option.setName('staff')
                .setDescription('Membro dello staff da recensire')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('motivazione')
                .setDescription('Motivazione o dettagli della recensione')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('stelle')
                .setDescription('Valutazione in stelle')
                .setRequired(true)
                .addChoices(
                    { name: '⭐ 1 Stella', value: '1 (1/5)' },
                    { name: '⭐ 1.5 Stelle', value: '1.5 (1.5/5)' },
                    { name: '⭐⭐ 2 Stelle', value: '2 (2/5)' },
                    { name: '⭐⭐ 2.5 Stelle', value: '2.5 (2.5/5)' },
                    { name: '⭐⭐⭐ 3 Stelle', value: '3 (3/5)' },
                    { name: '⭐⭐⭐ 3.5 Stelle', value: '3.5 (3.5/5)' },
                    { name: '⭐⭐⭐⭐ 4 Stelle', value: '4 (4/5)' },
                    { name: '⭐⭐⭐⭐ 4.5 Stelle', value: '4.5 (4.5/5)' },
                    { name: '⭐⭐⭐⭐⭐ 5 Stelle', value: '5 (5/5)' }
                ))
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

client.once('clientReady', async () => {
    console.log("==================================================");
    console.log("[BARI ITALY RP] Bot avviato con successo!");
    console.log(`Connesso come: ${client.user.tag}`);
    console.log("==================================================");

    try {
        console.log('Registrazione comandi slash in corso...');
        await rest.put(
            Routes.applicationCommands(CLIENT_ID),
            { body: commands },
        );
        console.log('Tutti i comandi slash sono stati registrati con successo!');
    } catch (error) {
        console.error('Errore nella registrazione dei comandi slash:', error);
    }
});

client.on('messageCreate', async message => {
    if (message.author.bot) return;

    if (message.content.startsWith('!setpannello')) {
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return message.reply({ content: "❌ Non hai i permessi di amministratore per usare questo comando." });
        }

        const embedSetup = new EmbedBuilder()
            .setColor(0x2ECC71)
            .setTitle("🎟️ CENTRO ASSISTENZA • BARI ITALY RP")
            .setDescription(
                `Benvenuto nel sistema di supporto ufficiale di **Bari Italy RP**.\n` +
                `Se hai bisogno di assistenza o vuoi metterti in contatto con il nostro team, seleziona la categoria più adatta alle tue esigenze tramite il menu a tendina sottostante:\n\n` +
                `📋 **Generale** \`•\` Richiedi supporto generico\n` +
                `🏛️ **Direttivi** \`•\` Contatta i direttivi per questioni di rango\n` +
                `🎮 **Admin In Game** \`•\` Richiedi supporto direttamente in gioco\n` +
                `🛑 **Blacklist** \`•\` Richiesta riservata solo ai gestori blacklist\n` +
                `🚨 **Segnalazione** \`•\` Segnala il comportamento scorretto di un utente\n` +
                `🔓 **Sban / Unban** \`•\` Richiesta di sban riservata ai Cittadini\n` +
                `🛡️ **Moderazione DS** \`•\` Risolvi problemi relativi a Discord\n` +
                `🏠 **Immobiliare** \`•\` Gestione immobiliare riservata ai Cittadini\n` +
                `🤝 **Partnership** \`•\` Invia una proposta per diventare partner\n` +
                `🤝 **Collaborazione** \`•\` Invia una proposta di collaborazione`
            )
            .setFooter({ text: "Bari Italy RP • Sistema di Ticket Ufficiale", iconURL: message.guild.iconURL() });

        const rowMenu = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('select_ticket')
                .setPlaceholder('📂 Clicca qui per selezionare una categoria...')
                .addOptions([
                    { label: 'Generale', value: 'Generale', description: 'Richiedi supporto generico', emoji: '📋' },
                    { label: 'Direttivi', value: 'Direttivi', description: 'Contatta i direttivi per questioni di rango', emoji: '🏛️' },
                    { label: 'Admin In Game', value: 'Admin In Game', description: 'Richiedi supporto direttamente in gioco', emoji: '🎮' },
                    { label: 'Blacklist', value: 'Blacklist', description: 'Richiesta riservata solo ai gestori blacklist', emoji: '🛑' },
                    { label: 'Segnalazione', value: 'Segnalazione', description: 'Segnala il comportamento scorretto di un utente', emoji: '🚨' },
                    { label: 'Sban / Unban', value: 'Sban / Unban', description: 'Richiesta di sban riservata ai Cittadini', emoji: '🔓' },
                    { label: 'Moderazione DS', value: 'Moderazione DS', description: 'Risolvi questioni o problemi relativi a Discord', emoji: '🛡️' },
                    { label: 'Immobiliare', value: 'Immobiliare', description: 'Gestione immobiliare riservata ai Cittadini', emoji: '🏠' },
                    { label: 'Partnership', value: 'Partnership', description: 'Invia una proposta per diventare partner', emoji: '🤝' },
                    { label: 'Collaborazione', value: 'Collaborazione', description: 'Invia una proposta di collaborazione', emoji: '🤝' }
                ])
        );

        await message.channel.send({ embeds: [embedSetup], components: [rowMenu] });
        await message.delete().catch(() => {});
        return;
    }
});

client.on('interactionCreate', async interaction => {
    // Gestione Menu a tendina per Apertura Ticket
    if (interaction.isStringSelectMenu() && interaction.customId === 'select_ticket') {
        const categoriaValore = interaction.values[0].toLowerCase().replace(/\s+/g, '-');
        const guild = interaction.guild;
        const member = interaction.member;

        await interaction.deferReply({ ephemeral: true });

        try {
            const ticketChannel = await guild.channels.create({
                name: `ticket-${categoriaValore}-${member.user.username}`,
                type: ChannelType.GuildText,
                parent: ID_CATEGORIA_TICKET,
                permissionOverwrites: [
                    {
                        id: guild.id,
                        deny: [PermissionsBitField.Flags.ViewChannel],
                    },
                    {
                        id: member.id,
                        allow: [
                            PermissionsBitField.Flags.ViewChannel,
                            PermissionsBitField.Flags.SendMessages,
                            PermissionsBitField.Flags.ReadMessageHistory,
                            PermissionsBitField.Flags.AttachFiles
                        ],
                    },
                    {
                        id: ID_RUOLO_STAFF_TICKET,
                        allow: [
                            PermissionsBitField.Flags.ViewChannel,
                            PermissionsBitField.Flags.SendMessages,
                            PermissionsBitField.Flags.ReadMessageHistory,
                            PermissionsBitField.Flags.AttachFiles
                        ],
                    }
                ]
            });

            const embedTicket = new EmbedBuilder()
                .setColor(0x2980B9)
                .setTitle("🎟️ TICKET APERTURA • BARI ITALY RP")
                .setDescription(
                    `Benvenuto nel tuo canale di supporto privato, <@${member.id}>.\n\n` +
                    `📌 **Categoria:** \`${interaction.values[0]}\`\n` +
                    `👤 **Utente:** \`${member.user.tag}\`\n\n` +
                    `Un membro del nostro team (<@&${ID_RUOLO_STAFF_TICKET}>) prenderà presto in carico la tua richiesta.\n\n` +
                    `> *Si prega di descrivere in modo dettagliato il problema o la richiesta per consentire allo staff di aiutarti tempestivamente.*`
                )
                .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
                .setFooter({ text: "Bari Italy RP • Supporto Clienti", iconURL: guild.iconURL() })
                .setTimestamp();

            const rowButtons = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('claim_ticket')
                    .setLabel('Prendi in Carico (Claim)')
                    .setEmoji('📌')
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId('chiudi_ticket')
                    .setLabel('Chiudi Ticket')
                    .setEmoji('🔒')
                    .setStyle(ButtonStyle.Danger)
            );

            await ticketChannel.send({
                content: `<@&${ID_RUOLO_STAFF_TICKET}> 🔔 Nuovo ticket aperto da <@${member.id}>!`,
                embeds: [embedTicket],
                components: [rowButtons]
            });

            await interaction.editReply({ content: `✅ Il tuo ticket è stato creato con successo: ${ticketChannel}` });
        } catch (err) {
            console.error("Errore nella creazione del ticket:", err);
            await interaction.editReply({ content: "❌ C'è stato un errore durante la creazione del canale ticket." });
        }
        return;
    }

    // Gestione Pulsante CLAIM Ticket
    if (interaction.isButton() && interaction.customId === 'claim_ticket') {
        if (!interaction.member.roles.cache.has(ID_RUOLO_STAFF_TICKET)) {
            return interaction.reply({ content: "❌ Non sei autorizzato a utilizzare questo pulsante (Riservato allo Staff).", ephemeral: true });
        }

        const channel = interaction.channel;
        try {
            await channel.permissionOverwrites.edit(ID_RUOLO_STAFF_TICKET, {
                SendMessages: false,
                ViewChannel: true,
                ReadMessageHistory: true
            });

            await channel.permissionOverwrites.edit(interaction.user.id, {
                SendMessages: true,
                ViewChannel: true,
                ReadMessageHistory: true
            });

            const embedClaim = new EmbedBuilder()
                .setColor(0xF1C40F)
                .setTitle("📌 TICKET PRESO IN CARICO")
                .setDescription(
                    `Questo ticket è ora gestito in esclusiva da <@${interaction.user.id}>.\n\n` +
                    `> *Gli altri membri dello staff possono continuare a visionare la conversazione.*`
                )
                .setTimestamp();

            const rowButtonsUpdated = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('unclaim_ticket')
                    .setLabel('Rilascia (Unclaim)')
                    .setEmoji('🔓')
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId('chiudi_ticket')
                    .setLabel('Chiudi Ticket')
                    .setEmoji('🔒')
                    .setStyle(ButtonStyle.Danger)
            );

            await interaction.message.edit({ components: [rowButtonsUpdated] });
            await interaction.reply({ embeds: [embedClaim] });
        } catch (err) {
            console.error("Errore nel claim del ticket:", err);
            await interaction.reply({ content: "❌ Si è verificato un errore durante il claim del ticket.", ephemeral: true });
        }
        return;
    }

    // Gestione Pulsante UNCLAIM Ticket
    if (interaction.isButton() && interaction.customId === 'unclaim_ticket') {
        if (!interaction.member.roles.cache.has(ID_RUOLO_STAFF_TICKET)) {
            return interaction.reply({ content: "❌ Non sei autorizzato a utilizzare questo pulsante (Riservato allo Staff).", ephemeral: true });
        }

        const channel = interaction.channel;
        try {
            await channel.permissionOverwrites.edit(ID_RUOLO_STAFF_TICKET, {
                SendMessages: true,
                ViewChannel: true,
                ReadMessageHistory: true
            });

            const embedUnclaim = new EmbedBuilder()
                .setColor(0x3498DB)
                .setTitle("🔓 TICKET RILASCIATO")
                .setDescription(
                    `Il ticket è stato rilasciato da <@${interaction.user.id}>.\n\n` +
                    `> *Tutti i membri dello staff possono tornare a scrivere.*`
                )
                .setTimestamp();

            const rowButtonsInitial = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('claim_ticket')
                    .setLabel('Prendi in Carico (Claim)')
                    .setEmoji('📌')
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId('chiudi_ticket')
                    .setLabel('Chiudi Ticket')
                    .setEmoji('🔒')
                    .setStyle(ButtonStyle.Danger)
            );

            await interaction.message.edit({ components: [rowButtonsInitial] });
            await interaction.reply({ embeds: [embedUnclaim] });
        } catch (err) {
            console.error("Errore nell'unclaim del ticket:", err);
            await interaction.reply({ content: "❌ Si è verificato un errore durante il rilascio del ticket.", ephemeral: true });
        }
        return;
    }

    // Gestione Pulsante Chiusura Ticket
    if (interaction.isButton() && interaction.customId === 'chiudi_ticket') {
        if (!interaction.member.roles.cache.has(ID_RUOLO_STAFF_TICKET)) {
            return interaction.reply({ content: "❌ Non sei autorizzato a chiudere i ticket (Riservato allo Staff).", ephemeral: true });
        }

        const channel = interaction.channel;
        await interaction.reply({ content: "🔒 Chiusura del ticket in corso e generazione transcript...", ephemeral: true });

        try {
            const messages = await channel.messages.fetch({ limit: 100 });
            let transcriptText = `=== TRANSCRIPT TICKET: ${channel.name} ===\nData: ${new Date().toLocaleString()}\n\n`;
            messages.reverse().forEach(m => {
                transcriptText += `[${m.createdAt.toLocaleString()}]: ${m.author.tag}: ${m.content}\n`;
            });

            const transcriptBuffer = Buffer.from(transcriptText, 'utf-8');

            const logChannel = await interaction.guild.channels.fetch(ID_CANALE_TRANSCRIPT).catch(() => null);
            if (logChannel && logChannel.isTextBased()) {
                await logChannel.send({
                    content: `📁 **Transcript del ticket:** \`${channel.name}\` (Chiuso da <@${interaction.user.id}>)`,
                    files: [{ attachment: transcriptBuffer, name: `transcript-${channel.name}.txt` }]
                });
            }

            const overwrites = channel.permissionOverwrites.cache;
            let targetUser = null;
            for (const [id, overwrite] of overwrites) {
                if (id !== interaction.guild.id && id !== ID_RUOLO_STAFF_TICKET) {
                    targetUser = await client.users.fetch(id).catch(() => null);
                    if (targetUser) break;
                }
            }

            if (targetUser) {
                await targetUser.send({
                    content: `📜 Ecco il transcript ufficiale del tuo ticket chiuso su **Bari Italy RP** (\`${channel.name}\`):`,
                    files: [{ attachment: transcriptBuffer, name: `transcript-${channel.name}.txt` }]
                }).catch(() => console.log("Impossibile inviare transcript in DM all'utente."));
            }

            setTimeout(async () => {
                await channel.delete().catch(() => {});
            }, 3000);

        } catch (err) {
            console.error("Errore nella chiusura del ticket:", err);
        }
        return;
    }

    if (!interaction.isChatInputCommand()) return;

    // COMANDO /RECENSIONE-STAFF
    if (interaction.commandName === 'recensione-staff') {
        await interaction.deferReply({ ephemeral: true });

        const staffMembro = interaction.options.getUser('staff');
        const motivazione = interaction.options.getString('motivazione');
        const stelle = interaction.options.getString('stelle');

        const canaleRecensioni = await interaction.guild.channels.fetch(ID_CANALE_RECENSIONI).catch(() => null);
        if (!canaleRecensioni || !canaleRecensioni.isTextBased()) {
            return await interaction.editReply({ content: "❌ Canale recensioni staff non configurato o non trovato." });
        }

        const embedRecensione = new EmbedBuilder()
            .setColor(0xE67E22)
            .setTitle("⭐ NUOVA RECENSIONE STAFF")
            .setDescription(
                `Un utente ha lasciato una valutazione ufficiale per un membro dello staff.\n\n` +
                `👤 **Autore:** <@${interaction.user.id}>\n` +
                `🛡️ **Staff Recensito:** <@${staffMembro.id}>\n` +
                `📊 **Valutazione:** ${stelle}\n\n` +
                `💬 **Motivazione / Dettagli:**\n> *${motivazione}*\n\n` +
                `🎉 Ottimo lavoro <@${staffMembro.id}>! <@&${ID_RUOLO_RECENSIONI_NOTIFICA}> terrà conto di questo feedback.`
            )
            .setThumbnail(staffMembro.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: "Bari Italy RP • Recensioni Staff", iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        try {
            await canaleRecensioni.send({ embeds: [embedRecensione] });
            await interaction.editReply({ content: "✅ Recensione inviata con successo nel canale dedicato!" });
        } catch (err) {
            console.error("Errore invio recensione:", err);
            await interaction.editReply({ content: "❌ Errore durante l'invio della recensione nel canale." });
        }
        return;
    }

    if (!interaction.member.roles.cache.has(ID_RUOLO_AUTORIZZATO)) {
        return await interaction.reply({ 
            content: "❌ Non sei autorizzato a utilizzare questo comando. Richiedi il ruolo delle forze dell'ordine.", 
            ephemeral: true 
        });
    }

    // COMANDO /ARRESTO
    if (interaction.commandName === 'arresto') {
        await interaction.deferReply({ ephemeral: true });

        const utenteArrestato = interaction.options.getUser('utente');
        const reparto = interaction.options.getString('reparto');
        const motivazione = interaction.options.getString('motivazione');
        const verbaleTesto = interaction.options.getString('verbale');

        const datiAgente = await cercaDatiAnagrafici(interaction.guild, interaction.user.id);
        const datiArrestato = await cercaDatiAnagrafici(interaction.guild, utenteArrestato.id);

        const embedArresto = new EmbedBuilder()
            .setColor(0x992D22)
            .setTitle("🚨 VERBALE DI ARRESTO UFFICIALE")
            .setDescription(
                `Un nuovo provvedimento restrittivo è stato registrato nei registri cittadini.\n\n` +
                `👮 **Agente Operante:** \`${datiAgente.nomeCognome}\` (<@${interaction.user.id}>)\n` +
                `🆔 **CF Agente:** \`${datiAgente.codiceFiscale}\`\n` +
                `🛡️ **Reparto:** \`${reparto}\`\n\n` +
                `👤 **Soggetto Arrestato:** \`${datiArrestato.nomeCognome}\` (<@${utenteArrestato.id}>)\n` +
                `🆔 **CF Soggetto:** \`${datiArrestato.codiceFiscale}\`\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `⚖️ **Motivazione dell'Arresto:**\n\`${motivazione}\`\n\n` +
                `📝 **Dettagli / Verbale dell'Accaduto:**\n> *${verbaleTesto}*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `🔒 *Il soggetto è stato preso in custodia in attesa del giudizio.*`
            )
            .setFooter({ text: "Bari Italy RP • Dipartimento di Giustizia e Sicurezza", iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        try {
            const canaleRegistro = await interaction.guild.channels.fetch(ID_CANALE_REGISTRO_ARRESTI);
            if (canaleRegistro && canaleRegistro.isTextBased()) {
                await canaleRegistro.send({ embeds: [embedArresto] });
            }
            await interaction.editReply({ content: "✅ Verbale di arresto registrato ed emesso con successo nel canale ufficiale!" });
        } catch (err) {
            console.error("Errore nell'invio del registro arresti:", err);
            await interaction.editReply({ content: "⚠️ Verbale creato, ma c'è stato un errore nell'invio automatico al canale dei registri." });
        }
    }

    // COMANDO /MULTA
    if (interaction.commandName === 'multa') {
        await interaction.deferReply();

        const utente = interaction.options.getUser('utente');
        const soldi = interaction.options.getInteger('soldi');
        const luogo = interaction.options.getString('luogo');
        const dettagli = interaction.options.getString('dettagli-accaduto');
        const violazioneScelta = interaction.options.getString('violazione');

        const datiAgente = await cercaDatiAnagrafici(interaction.guild, interaction.user.id);
        const datiUtente = await cercaDatiAnagrafici(interaction.guild, utente.id);

        const violazioneTrovata = listaViolazioni.find(v => v.value === violazioneScelta || v.name === violazioneScelta);
        const puntiPersi = violazioneTrovata ? violazioneTrovata.punti : 5;

        let puntiAttuali = puntiUtenti.get(utente.id);
        if (puntiAttuali === undefined) puntiAttuali = 20;

        puntiAttuali -= puntiPersi;
        if (puntiAttuali < 0) puntiAttuali = 0;

        let avvisoSpecialePatente = "";
        if (violazioneTrovata && violazioneTrovata.specialeSenzaPatente) {
            puntiAttuali = 0; 
            avvisoSpecialePatente = "\n⚠️ *Nota: Poiché è stata sanzionata la Guida senza Patente, non appena il cittadino otterrà la patente, partirà direttamente con **5 punti**.*";
            
            try {
                await utente.send({
                    embeds: [
                        new EmbedBuilder()
                            .setColor(0xE74C3C)
                            .setTitle("🚨 SANZIONE: GUIDA SENZA PATENTE")
                            .setDescription(
                                `Ti è stata contestata la violazione per **Guida senza Patente**.\n\n` +
                                `Ti informiamo che non appena conseguirai o ti verrà abilitata la patente, **partirai direttamente con 5 punti** anziché 20.`
                            )
                            .setTimestamp()
                    ]
                });
            } catch (err) {
                console.log("Impossibile inviare il DM all'utente per guida senza patente.");
            }
        }

        puntiUtenti.set(utente.id, puntiAttuali);

        let statoPatenteMsg = `Punti decurtati: \`-${puntiPersi}\` | Punti attuali: **${puntiAttuali}/20**`;

        try {
            const memberTarget = await interaction.guild.members.fetch(utente.id);

            if (puntiAttuali === 0) {
                await memberTarget.roles.remove(RUOLO_FINE_PUNTI).catch(() => {});

                let rifacimenti = conteggioRifacimenti.get(utente.id) || 0;
                rifacimenti++;
                conteggioRifacimenti.set(utente.id, rifacimenti);

                if (rifacimenti === 1) {
                    await memberTarget.roles.add(RUOLO_RIFACIMENTO_1);
                    statoPatenteMsg = `⚠️ **PATENTE RITIRATA (1° Rifacimento):** Punti esauriti (${puntiAttuali}/20)!`;
                } else if (rifacimenti === 2) {
                    await memberTarget.roles.add(RUOLO_RIFACIMENTO_2);
                    statoPatenteMsg = `⚠️ **PATENTE RITIRATA (2° Rifacimento):** Punti esauriti (${puntiAttuali}/20)!`;
                } else if (rifacimenti === 3) {
                    await memberTarget.roles.add(RUOLO_RIFACIMENTO_3);
                    statoPatenteMsg = `❌ **PATENTE RITIRATA (3° Rifacimento):** Punti esauriti (${puntiAttuali}/20)!`;
                } else if (rifacimenti >= 4) {
                    statoPatenteMsg = `🚫 **REVOCA DEFINITIVA:** 4ª volta senza punti. Non la potrà più rifare!`;
                }

                const puntiInizialiFuturi = (violazioneTrovata && violazioneTrovata.specialeSenzaPatente) ? 5 : 20;
                puntiUtenti.set(utente.id, puntiInizialiFuturi);

                await utente.send({
                    embeds: [
                        new EmbedBuilder()
                            .setColor(0xE74C3C)
                            .setTitle("🚨 ATTENZIONE: PUNTI PATENTE ESAURITI")
                            .setDescription(
                                `I tuoi punti patente sono terminati o azzerati a seguito di un provvedimento.\n\n` +
                                `📜 **Violazione:** \`${violazioneScelta}\`\n` +
                                `📉 **Punti attuali:** \`0/20\`\n\n` +
                                `La tua patente è stata ritirata. Segui le procedure per il rifacimento.` +
                                (violazioneTrovata && violazioneTrovata.specialeSenzaPatente ? "\n\n⚠️ *Avviso: Avendo commesso guida senza patente, alla nuova abilitazione partirai con 5 punti.*" : "")
                            )
                            .setTimestamp()
                    ]
                }).catch(() => console.log("Impossibile inviare il DM all'utente per fine punti."));
            }
        } catch (err) {
            console.error("Errore nella gestione ruoli patente:", err);
        }

        const embedMulta = new EmbedBuilder()
            .setColor(0xE67E22)
            .setTitle("🛡️ VERBALE DI SANZIONE AMMINISTRATIVA")
            .setDescription(
                `Un nuovo verbale ufficiale è stato registrato nel dipartimento.\n\n` +
                `👮 **Agente:** \`${datiAgente.nomeCognome}\` (<@${interaction.user.id}>)\n` +
                `🆔 **CF Agente:** \`${datiAgente.codiceFiscale}\`\n\n` +
                `👤 **Cittadino Sanzionato:** \`${datiUtente.nomeCognome}\` (<@${utente.id}>)\n` +
                `🆔 **CF Cittadino:** \`${datiUtente.codiceFiscale}\`\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `📜 **Violazione Contestata:**\n\`${violazioneScelta}\`\n\n` +
                `📍 **Luogo:** \`${luogo}\`\n` +
                `💶 **Valore Sanzione:** \`${soldi} €\`\n` +
                `📉 **Stato Punti / Patente:** ${statoPatenteMsg}${avvisoSpecialePatente}\n\n` +
                `📝 **Dettagli dell'accaduto:**\n> *${dettagli}*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `⚠️ *Il pagamento deve essere saldato presso gli uffici competenti.*`
            )
            .setFooter({ text: "Bari Italy RP • Dipartimento di Polizia", iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        try {
            const canaleRegistro = await interaction.guild.channels.fetch(ID_CANALE_REGISTRO_MULTE);
            if (canaleRegistro && canaleRegistro.isTextBased()) {
                await canaleRegistro.send({ embeds: [embedMulta] });
            }
            await interaction.editReply({ embeds: [embedMulta] });
        } catch (err) {
            console.error("Errore nell'invio del registro multe:", err);
            await interaction.editReply({ content: "⚠️ Multa registrata, ma c'è stato un errore nell'invio al canale." });
        }
    }
});

async function cercaDatiAnagrafici(guild, targetUserId) {
    let dati = { nomeCognome: "Non rinvenuto", codiceFiscale: "Non rinvenuto" };
    try {
        const canaleAnagrafe = await guild.channels.fetch(ID_CANALE_ANAGRAFICA);
        if (canaleAnagrafe && canaleAnagrafe.isTextBased()) {
            const messaggi = await canaleAnagrafe.messages.fetch({ limit: 100 });
            const msgTrovato = messaggi.find(m => 
                m.content.includes(targetUserId) || 
                m.embeds.some(embed => 
                    (embed.description && embed.description.includes(targetUserId)) ||
                    (embed.fields && embed.fields.some(f => f.value.includes(targetUserId)))
                )
            );

            let testoDaAnalizzare = "";
            if (msgTrovato) {
                testoDaAnalizzare = msgTrovato.content;
                if (msgTrovato.embeds.length > 0) {
                    msgTrovato.embeds.forEach(emb => {
                        if (emb.description) testoDaAnalizzare += " " + emb.description;
                        emb.fields.forEach(f => testoDaAnalizzare += ` ${f.name} ${f.value}`);
                    });
                }
            }

            const matchNome = testoDaAnalizzare.match(/(?:Nome e Cognome(?:\sRP)?[:\s]+)([^\n\r]+)/i);
            if (matchNome) dati.nomeCognome = matchNome[1].trim();

            const matchCf = testoDaAnalizzare.match(/[A-Z0-9]{16}/i) || testoDaAnalizzare.match(/(?:Codice Fiscale(?:\sUfficiale)?[:\s]+)([A-Z0-9]+)/i);
            if (matchCf) dati.codiceFiscale = matchCf[1] || matchCf[0];
        }
    } catch (err) {
        console.error("Errore lettura anagrafica:", err);
    }
    return dati;
}

client.login(TOKEN);