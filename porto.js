const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    ActionRowBuilder, 
    StringSelectMenuBuilder, 
    ModalBuilder, 
    TextInputBuilder, 
    TextInputStyle, 
    ButtonBuilder, 
    ButtonStyle 
} = require('discord.js');

// Inizializzazione del client Discord con tutti i permessi e gli intents necessari
const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ] 
});

// Configurazione degli ID fissi per canali e ruoli del server RP
const ID_CANALE_GESTIONE = "1527795948753781007";
const ID_CANALE_APPROVATO = "1527952795431604334";
const ID_CANALE_RIFIUTATO = "1527952902583488554";

const RUOLO_ATTESA = "1527952644575072326";
const RUOLO_POSSESSO = "1527952544847102062";

// Evento di avvio e log di conferma connessione del bot
client.once('clientReady', async () => {
    console.log("==================================================");
    console.log("[BARI ITALY RP] Sistema Porto d'Armi avviato con successo!");
    console.log(`Connesso come: ${client.user.tag}`);
    console.log("==================================================");
});

// Gestione della creazione dei messaggi per il pannello interattivo del comando !setporto
client.on('messageCreate', async message => {
    if (message.author.bot) return;

    if (message.content === '!setporto') {
        const embedPannello = new EmbedBuilder()
            .setColor(0xE67E22)
            .setTitle("🎯 BARI ITALY RP — LICENZA PORTO D'ARMI")
            .setDescription(
                "Benvenuto nell'archivio ufficiale della **Questura di Bari Italy RP 🛡️**.\n\n" +
                "Per acquistare e detenere legalmente armi da fuoco sul territorio cittadino è obbligatorio ottenere il regolare porto d'armi 🔫.\n\n" +
                "📋 **Come procedere:**\n" +
                "Seleziona la tipologia desiderata dal menu a tendina sottostante. *Nota bene: puoi richiedere tipologie diverse o riprovare se ti è stata rifiutata, ma non puoi richiedere una tipologia già approvata ⚠️.*\n\n" +
                "🎯 **Tipologie Disponibili**\n" +
                "🏹 **P1** — Sportivo / Tiro a Segno\n" +
                "🦌 **P2** — Caccia / Attività Venatoria\n" +
                "🛡️ **P3** — Difesa Personale\n" +
                "💼 **P4** — Uso Lavorativo / Vigilanza"
            )
            .setFooter({ text: "Questura di Bari • Servizio Licenze e Armi ⚖️", iconURL: message.guild.iconURL() });

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('apri_modal_porto')
            .setPlaceholder('🎯 Seleziona la tipologia di porto d\'armi...')
            .addOptions([
                { label: 'P1 — Sportivo / Tiro a Segno', description: 'Porto d\'armi per uso sportivo e poligono', value: 'P1 — Sportivo', emoji: '🏹' },
                { label: 'P2 — Caccia / Attività Venatoria', description: 'Porto d\'armi per attività venatoria e caccia', value: 'P2 — Caccia', emoji: '🦌' },
                { label: 'P3 — Difesa Personale', description: 'Porto d\'armi per difesa personale e tutela', value: 'P3 — Difesa', emoji: '🛡️' },
                { label: 'P4 — Uso Lavorativo / Vigilanza', description: 'Porto d\'armi per scorta o vigilanza armata', value: 'P4 — Lavoro', emoji: '💼' }
            ]);

        const row = new ActionRowBuilder().addComponents(selectMenu);

        await message.channel.send({ embeds: [embedPannello], components: [row] });
        await message.delete().catch(() => {});
    }
});

// Gestione centrale di tutte le interazioni (Menu a tendina, Modali e Pulsanti Staff)
client.on('interactionCreate', async interaction => {
    
    // Gestione della selezione dal menu a tendina e apertura del modale di richiesta
    if (interaction.isStringSelectMenu() && interaction.customId === 'apri_modal_porto') {
        const member = interaction.member;
        const tipologiaScelta = interaction.values[0];
        
        // NESSUN BLOCCO GLOBALE SULLE RICHIESTE IN ATTESA: L'utente può inviare richieste per tipologie differenti o nuove anche se ha altre richieste pendenti, tranne per la singola tipologia esatta che sta inviando (controllata nel canale gestione per evitare lo stesso identico doppione in corso).
        const canaleGestioneCheck = interaction.guild.channels.cache.get(ID_CANALE_GESTIONE);
        if (canaleGestioneCheck) {
            const messages = await canaleGestioneCheck.messages.fetch({ limit: 100 }).catch(() => null);
            if (messages) {
                const richiestaStessaTipologiaInCorso = messages.find(m => 
                    m.embeds.length > 0 && 
                    m.embeds[0].fields.some(f => f.value.includes(interaction.user.id)) &&
                    m.embeds[0].fields.some(f => f.value.includes(tipologiaScelta))
                );
                if (richiestaStessaTipologiaInCorso) {
                    return interaction.reply({ content: `❌ Hai già una richiesta in corso per questa specifica tipologia (**${tipologiaScelta}**) in Questura!`, ephemeral: true });
                }
            }
        }

        // Controllo nel canale degli APPROVATI: Blocca SOLO se QUESTA SPECIFICA tipologia è stata approvata in passato. 
        // Se è stata RIFIUTATA in passato, il bot la ignora completamente permettendo all'utente di rifarla senza alcun problema.
        const canaleApprovatoCheck = interaction.guild.channels.cache.get(ID_CANALE_APPROVATO);
        if (canaleApprovatoCheck) {
            const messagesApprovati = await canaleApprovatoCheck.messages.fetch({ limit: 100 }).catch(() => null);
            if (messagesApprovati) {
                const giaApprovato = messagesApprovati.find(m => 
                    m.embeds.length > 0 && 
                    m.embeds[0].fields.some(f => f.value.includes(interaction.user.id)) && 
                    m.embeds[0].fields.some(f => f.value.includes(tipologiaScelta))
                );
                if (giaApprovato) {
                    return interaction.reply({ content: `❌ Questa tipologia (**${tipologiaScelta}**) ti è già stata **APPROVATA** in passato! Non puoi richiederla di nuovo, ma puoi richiedere altre tipologie (come la difesa personale se hai fatto il lavoro, o viceversa).`, ephemeral: true });
                }
            }
        }

        const modal = new ModalBuilder()
            .setCustomId(`modal_porto_${tipologiaScelta}`)
            .setTitle("Modulo Richiesta Porto d'Armi");

        const q1 = new TextInputBuilder().setCustomId('anni_rp').setLabel("Hai più di 21 anni in RP?").setStyle(TextInputStyle.Short).setPlaceholder("Sì / No").setRequired(true);
        const q2 = new TextInputBuilder().setCustomId('fedina_penale').setLabel("Fedina Penale Pulita?").setStyle(TextInputStyle.Short).setPlaceholder("Sì / No").setRequired(true);
        const q3 = new TextInputBuilder().setCustomId('motivazione').setLabel("Motivazione").setStyle(TextInputStyle.Paragraph).setPlaceholder("Scrivi la motivazione...").setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(q1), 
            new ActionRowBuilder().addComponents(q2), 
            new ActionRowBuilder().addComponents(q3)
        );
        
        await interaction.showModal(modal);
    }

    // Gestione dell'invio del modulo compilato dall'utente
    else if (interaction.isModalSubmit() && interaction.customId.startsWith('modal_porto_')) {
        const tipologia = interaction.customId.replace('modal_porto_', '');
        const anniRp = interaction.fields.getTextInputValue('anni_rp');
        const fedina = interaction.fields.getTextInputValue('fedina_penale');
        const motivazione = interaction.fields.getTextInputValue('motivazione');

        const member = interaction.member;
        
        // Assegnazione del ruolo di attesa generale (senza bloccare altre richieste se non previsto)
        await member.roles.add(RUOLO_ATTESA).catch(err => console.log("Errore assegnazione ruolo attesa:", err));

        const canaleGestione = interaction.guild.channels.cache.get(ID_CANALE_GESTIONE);
        if (!canaleGestione) return interaction.reply({ content: "Canale gestione non trovato!", ephemeral: true });

        const embedRichiesta = new EmbedBuilder()
            .setColor(0xE67E22)
            .setTitle("🎯 PORTO D'ARMI — IN ATTESA DI REVISIONE")
            .addFields(
                { name: "👤 Candidato", value: `<@${interaction.user.id}>`, inline: false },
                { name: "📌 Tipologia Richiesta", value: `\`${tipologia}\``, inline: false },
                { name: "🎂 Hai 21 anni in RP?", value: `${anniRp}`, inline: false },
                { name: "🛡️ Fedina Penale Pulita", value: `${fedina}`, inline: false },
                { name: "📝 Motivazione", value: `${motivazione}`, inline: false }
            )
            .setTimestamp();

        const rowBottoni = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`accetta_porto_${interaction.user.id}_${tipologia}_${anniRp}_${fedina}_${motivazione}`).setLabel('Approva').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId(`rifiuta_porto_${interaction.user.id}_${tipologia}_${anniRp}_${fedina}_${motivazione}`).setLabel('Rifiuta').setStyle(ButtonStyle.Danger)
        );

        await canaleGestione.send({ embeds: [embedRichiesta], components: [rowBottoni] });
        await interaction.reply({ content: "✅ Richiesta inviata con successo alla Questura!", ephemeral: true });
    }

    // Gestione dei pulsanti di approvazione o rifiuto da parte dello staff autorizzato
    else if (interaction.isButton() && (interaction.customId.startsWith('accetta_porto_') || interaction.customId.startsWith('rifiuta_porto_'))) {
        const parti = interaction.customId.split('_');
        const azione = parti[0];
        const targetId = parti[2];
        const tipologia = parti[3];
        const anniRp = parti[4] || "Sì";
        const fedina = parti[5] || "Sì";
        const motivazione = parti.slice(6).join('_') || "Approvato ufficialmente";

        const targetMember = await interaction.guild.members.fetch(targetId).catch(() => null);

        // Logica eseguita in caso di approvazione della richiesta
        if (azione === 'accetta') {
            const canaleApprovato = interaction.guild.channels.cache.get(ID_CANALE_APPROVATO);
            
            const embedCanale = new EmbedBuilder()
                .setColor(0x2ECC71)
                .setTitle("🎯 PORTO D'ARMI — APPROVATO")
                .addFields(
                    { name: "Candidato", value: `<@${targetId}>`, inline: false },
                    { name: "📌 Tipologia Richiesta", value: `\`${tipologia}\``, inline: false },
                    { name: "🎂 Hai 21 anni in RP?", value: `${anniRp}`, inline: false },
                    { name: "🛡️ Fedina Penale Pulita", value: `${fedina}`, inline: false },
                    { name: "📝 Motivazione", value: `${motivazione}`, inline: false },
                    { name: "✏️ Esito & Staff", value: `✅ **APPROVATO**\nRichiesta accettata da <@${interaction.user.id}>`, inline: false }
                )
                .setTimestamp();

            if (canaleApprovato) await canaleApprovato.send({ embeds: [embedCanale] });

            if (targetMember) {
                await targetMember.roles.remove(RUOLO_ATTESA).catch(() => {});
                await targetMember.roles.add(RUOLO_POSSESSO).catch(() => {});

                await targetMember.send(
                    `🛡️ **QUESTURA DI BARI RP — NOTIFICA ESITO** 🛡️\n\n` +
                    `🎯 **COMPLIMENTI, HAI OTTENUTO IL PORTO D'ARMI!** 🎯\n\n` +
                    `Salve <@${targetId}>, il tuo modulo per il Porto d'Armi è stato revisionato e approvato con successo dalla Questura.\n\n` +
                    `📌 **ESITO:** APPROVATO 🟢\n` +
                    `🎖️ **STATO:** Ti è stato convalidato il porto d'armi nel server.\n\n` +
                    `Da questo momento sei autorizzato all'acquisto e al porto legale delle armi consentite. Ricorda di rispettare rigorosamente le leggi cittadine e di non estrarre armi senza giustificato motivo RP! 🚓\n\n` +
                    `Buon proseguimento nelle strade di Bari RP!\n` +
                    `----------------------------------------\n` +
                    `✨ Richiesta porto d'armi accettata da <@${interaction.user.id}>`
                ).catch(() => {});
            }

            await interaction.message.delete().catch(() => {});
        } 
        
        // Logica eseguita in caso di rifiuto della richiesta
        else if (azione === 'rifiuta') {
            const canaleRifiutato = interaction.guild.channels.cache.get(ID_CANALE_RIFIUTATO);

            const embedCanale = new EmbedBuilder()
                .setColor(0xE74C3C)
                .setTitle("🎯 PORTO D'ARMI — RIFIUTATO")
                .addFields(
                    { name: "Candidato", value: `<@${targetId}>`, inline: false },
                    { name: "📌 Tipologia Richiesta", value: `\`${tipologia}\``, inline: false },
                    { name: "🎂 Hai 21 anni in RP?", value: `${anniRp}`, inline: false },
                    { name: "🛡️ Fedina Penale Pulita", value: `${fedina}`, inline: false },
                    { name: "📝 Motivazione", value: `${motivazione}`, inline: false },
                    { name: "✏️ Esito & Staff", value: `❌ **RESPINTO**\nRichiesta rifiutata da <@${interaction.user.id}>`, inline: false }
                )
                .setTimestamp();

            if (canaleRifiutato) await canaleRifiutato.send({ embeds: [embedCanale] });

            if (targetMember) {
                await targetMember.roles.remove(RUOLO_ATTESA).catch(() => {});

                await targetMember.send(
                    `🛡️ **QUESTURA DI BARI RP — NOTIFICA ESITO** 🛡️\n\n` +
                    `❌ **RICHIESTA PORTO D'ARMI RESPINTA** ❌\n\n` +
                    `Salve <@${targetId}>, il tuo modulo per il Porto d'Armi è stato esaminato dalla Questura ma purtroppo **non è stato accettato**.\n\n` +
                    `📌 **ESITO:** RIFIUTATO 🔴\n` +
                    `💬 **MOTIVAZIONE:** Requisiti non idonei o non conformi.\n\n` +
                    `Potrai eventualmente ripresentare una nuova richiesta in futuro dopo aver risolto le motivazioni indicate.\n\n` +
                    `Buon proseguimento nelle strade di Bari RP!\n` +
                    `----------------------------------------\n` +
                    `✨ Richiesta rifiutata da <@${interaction.user.id}>`
                ).catch(() => {});
            }

            await interaction.message.delete().catch(() => {});
        }
    }
});