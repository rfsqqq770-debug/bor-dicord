const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    SlashCommandBuilder, 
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
const ID_CANALE_REGISTRO_MULTE = "1527321280565481592"; 
const ID_RUOLO_AUTORIZZATO = "1529412784880881764";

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

// Mappe per tracciare punti e numero di rifacimenti
const puntiUtenti = new Map(); 
const conteggioRitiriPatente = new Map();
const conteggioRifacimenti = new Map();

const listaViolazioni = [
    { name: "N°9 BIS | Organizzazione o partecipazione a competizioni in velocità con veicoli a motore", value: "N°9 BIS | Organizzazione o partecipazione a competizioni in velocità con veicoli a motore", punti: 8 },
    { name: "N°79 | Veicolo non idoneo alla circolazione (veicolo fumante ecc.)", value: "N°79 | Veicolo non idoneo alla circolazione (veicolo fumante ecc.)", punti: 3 },
    { name: "N°100 | Veicolo munito di targa rimossa, non propria o contraffatta", value: "N°100 | Veicolo munito di targa rimossa, non propria o contraffatta", punti: 10 },
    { name: "N°116 | Guida senza patente", value: "N°116 | Guida senza patente", punti: 20, specialeSenzaPatente: true },
    { name: "N°141 | Guida pericolosa (comprende derapate, sgommate)", value: "N°141 | Guida pericolosa (comprende derapate, sgommate)", punti: 5 },
    { name: "N°142 | Eccesso di velocità", value: "N°142 | Eccesso di velocità", punti: 6 },
    { name: "N°143 | Guida contromano", value: "N°143 | Guida contromano", punti: 6 },
    { name: "N°145 | Mancata precedenza (stop non rispettato ecc.)", value: "N°145 | Mancata precedenza (stop non rispettato ecc.)", punti: 5 },
    { name: "N°146 | Mancato stop al rosso", value: "N°146 | Mancato stop al rosso", punti: 6 },
    { name: "N°148 | Sorpasso doppia linea continua", value: "N°148 | Sorpasso doppia linea continua", punti: 5 },
    { name: "N°154 | Inversione di marcia", value: "N°154 | Inversione di marcia", punti: 4 },
    { name: "N°156 | Abuso del clacson", value: "N°156 | Abuso del clacson", punti: 2 },
    { name: "N°158 | Divieto di fermata e sosta dei veicoli", value: "N°158 | Divieto di fermata e sosta dei veicoli", punti: 2 },
    { name: "N°186 | Guida in stato di ebbrezza", value: "N°186 | Guida in stato di ebbrezza", punti: 15 },
    { name: "N°193 | Obbligo dell'assicurazione di responsabilità civile", value: "N°193 | Obbligo dell'assicurazione di responsabilità civile", punti: 10 }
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
                .setDescription('Seleziona la violazione contestata')
                .setRequired(true)
                .addChoices(
                    ...listaViolazioni.map(v => ({ name: v.name.substring(0, 100), value: v.value.substring(0, 100) }))
                ))
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

client.once('clientReady', async () => {
    console.log("==================================================");
    console.log("[BARI ITALY RP] Bot Forze dell'Ordine avviato con successo!");
    console.log(`Connesso come: ${client.user.tag}`);
    console.log("==================================================");

    try {
        console.log('Registrazione comandi slash (/arresto e /multa) in corso...');
        await rest.put(
            Routes.applicationCommands(CLIENT_ID),
            { body: commands },
        );
        console.log('Tutti i comandi slash sono stati registrati con successo!');
    } catch (error) {
        console.error('Errore nella registrazione dei comandi slash:', error);
    }
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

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