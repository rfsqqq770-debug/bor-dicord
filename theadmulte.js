const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder, 
    SlashCommandBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    REST, 
    Routes,
    ChannelType 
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

// Ruoli specifici richiesti
const ID_RUOLO_STIPENDIO = "1538223982497628302";
const ID_RUOLO_RICERCATO_ARRESTABILE = "1538226969404244108";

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

// Mappe per tracciare dati, punti e portafoglio
const puntiUtenti = new Map(); 
const portafoglioUtenti = new Map();
const conteggioRifacimenti = new Map();

// INDICE MULTE ESATTO (Prezzi alti proporzionati a stipendi da ~800€)
const listaViolazioni = [
    { name: "Nº9 BIS | Organizzazione o partecipazione a competizioni in velocità", value: "Nº9 BIS | Organizzazione o partecipazione a competizioni in velocità", punti: 10, prezzo: 1400 },
    { name: "Nº79 | Veicolo non idoneo alla circolazione (veicolofumante ecc.)", value: "Nº79 | Veicolo non idoneo alla circolazione (veicolofumante ecc.)", punti: 3, prezzo: 250 },
    { name: "Nº100 | Veicolo munito di targa rimossa, non propria o contraffatta", value: "Nº100 | Veicolo munito di targa rimossa, non propria o contraffatta", punti: 10, prezzo: 1500 },
    { name: "Nº116 | Guida senza patente", value: "Nº116 | Guida senza patente", punti: 0, prezzo: 3000 },
    { name: "Nº141 | Guida pericolosa (comprende derapate, sgommate)", value: "Nº141 | Guida pericolosa (comprende derapate, sgommate)", punti: 5, prezzo: 350 },
    { name: "Nº142 | Eccesso di velocità", value: "Nº142 | Eccesso di velocità", punti: 4, prezzo: 400 },
    { name: "Nº143 | Guida contromano", value: "Nº143 | Guida contromano", punti: 4, prezzo: 450 },
    { name: "Nº145 | Mancata precedenza (stop non rispettato ecc.)", value: "Nº145 | Mancata precedenza (stop non rispettato ecc.)", punti: 5, prezzo: 380 },
    { name: "Nº146 | Mancato stop al rosso", value: "Nº146 | Mancato stop al rosso", punti: 6, prezzo: 500 },
    { name: "Nº148 | Sorpasso doppia linea continua", value: "Nº148 | Sorpasso doppia linea continua", punti: 5, prezzo: 450 },
    { name: "Nº154 | Inversione di marcia", value: "Nº154 | Inversione di marcia", punti: 2, prezzo: 200 },
    { name: "Nº156 | Abuso del clacson", value: "Nº156 | Abuso del clacson", punti: 0, prezzo: 100 },
    { name: "Nº158 | Divieto di fermata e sosta dei veicoli", value: "Nº158 | Divieto di fermata e sosta dei veicoli", punti: 0, prezzo: 120 },
    { name: "Nº186 | Guida in stato di ebbrezza", value: "Nº186 | Guida in stato di ebbrezza", punti: 10, prezzo: 1200 },
    { name: "Nº193 | Obbligo dell'assicurazione di responsabilità civile", value: "Nº193 | Obbligo dell'assicurazione di responsabilità civile", punti: 5, prezzo: 1500 }
];

const commands = [
    new SlashCommandBuilder()
        .setName('arresto')
        .setDescription('Emetti un verbale di arresto ufficiale per un cittadino')
        .addUserOption(option => option.setName('utente').setDescription('Utente arrestato').setRequired(true))
        .addStringOption(option => option.setName('reparto').setDescription('Reparto di appartenenza').setRequired(true)
            .addChoices(
                { name: 'Carabinieri', value: 'Carabinieri' },
                { name: 'Militarie', value: 'Militarie' },
                { name: 'Altro', value: 'Altro' }
            ))
        .addStringOption(option => option.setName('motivazione').setDescription('Motivazione principale').setRequired(true))
        .addStringOption(option => option.setName('verbale').setDescription('Dettagli e svolgimento').setRequired(true)),

    new SlashCommandBuilder()
        .setName('multa')
        .setDescription('Emetti un verbale di sanzione ufficiale a un cittadino (con importo automatico)')
        .addUserOption(option => option.setName('utente').setDescription('Utente da multare').setRequired(true))
        .addStringOption(option => option.setName('violazione').setDescription('Violazione contestata (determina il prezzo)').setRequired(true)
            .addChoices(...listaViolazioni.map(v => ({ name: v.name.substring(0, 100), value: v.value.substring(0, 100) }))))
        .addStringOption(option => option.setName('luogo').setDescription('Luogo dell\'infrazione').setRequired(true))
        .addStringOption(option => option.setName('dettagli-accaduto').setDescription('Dettagli dell\'accaduto').setRequired(true)),

    new SlashCommandBuilder()
        .setName('stipendio')
        .setDescription('Eroga i fondi stipendio a un cittadino per pagare multe/arresti')
        .addUserOption(option => option.setName('utente').setDescription('Cittadino beneficiario').setRequired(true))
        .addIntegerOption(option => option.setName('importo').setDescription('Quantità di soldi in euro (€)').setRequired(true)),

    new SlashCommandBuilder()
        .setName('portafoglio')
        .setDescription('Visualizza il saldo attuale del tuo portafoglio')
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

client.once('clientReady', async () => {
    console.log("==================================================");
    console.log("[BARI ITALY RP] Bot Forze dell'Ordine avviato con successo!");
    console.log(`Connesso come: ${client.user.tag}`);
    console.log("==================================================");

    try {
        await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
        console.log('Comandi slash registrati correttamente.');
    } catch (error) {
        console.error('Errore registrazione comandi:', error);
    }
});

client.on('interactionCreate', async interaction => {
    if (interaction.isButton()) {
        if (interaction.customId.startsWith('paga_multa_')) {
            const userIdMultato = interaction.customId.split('_')[2];
            if (interaction.user.id !== userIdMultato) {
                return await interaction.reply({ content: "❌ Solo il cittadino sanzionato può pagare questa multa!", ephemeral: true });
            }

            const embedOriginale = interaction.message.embeds[0];
            let importoMulta = 0;
            if (embedOriginale && embedOriginale.description) {
                const matchImporto = embedOriginale.description.match(/Valore Sanzione:\*\* `(\d+) €`/);
                if (matchImporto) importoMulta = parseInt(matchImporto[1]);
            }

            let saldoUtente = portafoglioUtenti.get(interaction.user.id) || 0;
            if (saldoUtente < importoMulta) {
                return await interaction.reply({ 
                    content: `❌ Non hai abbastanza fondi nel portafoglio per pagare questa multa! Saldo attuale: **${saldoUtente} €**, Richiesti: **${importoMulta} €**. Hai 24 ore di tempo per farti accreditare lo stipendio.`, 
                    ephemeral: true 
                });
            }

            saldoUtente -= importoMulta;
            portafoglioUtenti.set(interaction.user.id, saldoUtente);

            const rowDisattivata = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('pagato_gia')
                    .setLabel('Multa Pagata')
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(true)
                    .setEmoji('✅')
            );

            await interaction.update({ components: [rowDisattivata] });
            await interaction.followUp({ content: `✅ Hai pagato con successo la multa di **${importoMulta} €**. Il thread verrà eliminato tra pochi secondi...`, ephemeral: true });

            try {
                const codiceTransazione = "TRX-" + Math.floor(10000000 + Math.random() * 90000000);
                const dataOra = new Date().toLocaleString('it-IT');
                
                const embedRicevuta = new EmbedBuilder()
                    .setColor(0x2ECC71)
                    .setTitle("💳 RICEVUTA DI PAGAMENTO UFFICIALE • BARI PAY")
                    .setDescription(
                        `La transazione bancaria è stata completata con successo.\n\n` +
                        `🧾 **Codice Operazione:** \`${codiceTransazione}\`\n` +
                        `🏛️ **Ente Beneficiario:** \`Dipartimento Tesoreria Comune di Bari\`\n` +
                        `👤 **Ordinante:** <@${interaction.user.id}>\n` +
                        `📉 **Importo Addebitato:** \`-${importoMulta} €\`\n` +
                        `💰 **Nuovo Saldo Portafoglio:** \`${saldoUtente} €\`\n` +
                        `📅 **Data e Ora:** \`${dataOra}\`\n\n` +
                        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                        `✅ *Il pagamento risulta saldato regolarmente nei registri cittadini.*`
                    )
                    .setFooter({ text: "Bari Italy RP • Servizi Bancari Digitali", iconURL: interaction.guild.iconURL() })
                    .setTimestamp();

                await interaction.user.send({ embeds: [embedRicevuta] });
            } catch (err) {
                console.error("Impossibile inviare la ricevuta in DM:", err);
            }

            // ELIMINAZIONE AUTOMATICA DEL THREAD DOPO IL PAGAMENTO (3 secondi)
            setTimeout(async () => {
                try {
                    if (interaction.channel && interaction.channel.isThread()) {
                        await interaction.channel.delete("Multa pagata dal cittadino");
                    }
                } catch (e) {
                    console.error("Impossibile eliminare il thread:", e);
                }
            }, 3000);
        }
        return;
    }

    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'portafoglio') {
        await interaction.deferReply({ ephemeral: true });
        const saldo = portafoglioUtenti.get(interaction.user.id) || 0;
        return await interaction.editReply({ content: `💼 Il tuo portafoglio contiene attualmente: **${saldo} €**` });
    }

    if (interaction.commandName === 'stipendio') {
        if (!interaction.member.roles.cache.has(ID_RUOLO_STIPENDIO)) {
            return await interaction.reply({ content: "❌ Non sei autorizzato a usare questo comando.", ephemeral: true });
        }

        await interaction.deferReply({ ephemeral: true });
        const utenteDest = interaction.options.getUser('utente');
        const importo = interaction.options.getInteger('importo');

        let saldoAttuale = portafoglioUtenti.get(utenteDest.id) || 0;
        saldoAttuale += importo;
        portafoglioUtenti.set(utenteDest.id, saldoAttuale);

        await interaction.editReply({ content: `✅ Con successo accreditati **${importo} €** a <@${utenteDest.id}>. Nuovo saldo: **${saldoAttuale} €**` });
        return;
    }

    if (!interaction.member.roles.cache.has(ID_RUOLO_AUTORIZZATO)) {
        return await interaction.reply({ content: "❌ Non sei autorizzato a utilizzare questo comando.", ephemeral: true });
    }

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
                `🔒 *Il soggetto è stato preso in custodia.*`
            )
            .setFooter({ text: "Bari Italy RP • Dipartimento di Giustizia e Sicurezza", iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        try {
            const canaleRegistro = await interaction.guild.channels.fetch(ID_CANALE_REGISTRO_ARRESTI);
            if (canaleRegistro && canaleRegistro.isTextBased()) {
                const messaggioInviato = await canaleRegistro.send({ embeds: [embedArresto] });
                
                const threadArresto = await messaggioInviato.startThread({
                    name: `arresto-${datiArrestato.nomeCognome.replace(/\s+/g, '-').toLowerCase().substring(0, 40)}`,
                    autoArchiveDuration: 1440,
                    type: ChannelType.PublicThread,
                    reason: `Discussione ufficiale per l'arresto`
                });

                await threadArresto.send({
                    content: `🔒 **Thread pubblico di sicurezza.**\nDiscussione aperta per il caso di <@${utenteArrestato.id}>.`
                });
            }
            await interaction.editReply({ content: "✅ Verbale di arresto registrato e thread pubblico creato con successo!" });
        } catch (err) {
            console.error("Errore arresto:", err);
            await interaction.editReply({ content: "⚠️ Errore nella creazione del verbale d'arresto." });
        }
    }

    if (interaction.commandName === 'multa') {
        await interaction.deferReply({ ephemeral: true });

        const utente = interaction.options.getUser('utente');
        const violazioneScelta = interaction.options.getString('violazione');
        const luogo = interaction.options.getString('luogo');
        const dettagli = interaction.options.getString('dettagli-accaduto');

        const datiAgente = await cercaDatiAnagrafici(interaction.guild, interaction.user.id);
        const datiUtente = await cercaDatiAnagrafici(interaction.guild, utente.id);

        const violazioneTrovata = listaViolazioni.find(v => v.value === violazioneScelta || v.name === violazioneScelta);
        const puntiPersi = violazioneTrovata ? violazioneTrovata.punti : 5;
        const soldi = violazioneTrovata ? violazioneTrovata.prezzo : 350;

        let puntiAttuali = puntiUtenti.get(utente.id);
        if (puntiAttuali === undefined) puntiAttuali = 20;
        puntiAttuali -= puntiPersi;
        if (puntiAttuali < 0) puntiAttuali = 0;
        puntiUtenti.set(utente.id, puntiAttuali);

        let statoPatenteMsg = `Punti decurtati: \`-${puntiPersi}\` | Punti attuali: **${puntiAttuali}/20**`;

        try {
            const memberTarget = await interaction.guild.members.fetch(utente.id);
            if (puntiAttuali === 0) {
                await memberTarget.roles.remove(RUOLO_FINE_PUNTI).catch(() => {});
                let rifacimenti = conteggioRifacimenti.get(utente.id) || 0;
                rifacimenti++;
                conteggioRifacimenti.set(utente.id, rifacimenti);

                if (rifacimenti === 1) await memberTarget.roles.add(RUOLO_RIFACIMENTO_1);
                else if (rifacimenti === 2) await memberTarget.roles.add(RUOLO_RIFACIMENTO_2);
                else if (rifacimenti === 3) await memberTarget.roles.add(RUOLO_RIFACIMENTO_3);

                puntiUtenti.set(utente.id, 20);
            }
        } catch (err) {
            console.error("Errore ruoli patente:", err);
        }

        const embedMultaCanale = new EmbedBuilder()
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
                `📉 **Stato Punti / Patente:** ${statoPatenteMsg}\n\n` +
                `📝 **Dettagli dell'accaduto:**\n> *${dettagli}*\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `⚠️ *Il pagamento deve essere saldato entro 24 ore.*`
            )
            .setFooter({ text: "Bari Italy RP • Dipartimento di Polizia", iconURL: interaction.guild.iconURL() })
            .setTimestamp();

        const rowPaga = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`paga_multa_${utente.id}`)
                .setLabel('Paga Multa')
                .setStyle(ButtonStyle.Success)
                .setEmoji('💶')
        );

        try {
            const canaleRegistro = await interaction.guild.channels.fetch(ID_CANALE_REGISTRO_MULTE);
            if (canaleRegistro && canaleRegistro.isTextBased()) {
                const msgCanale = await canaleRegistro.send({ embeds: [embedMultaCanale] });

                const threadMulta = await msgCanale.startThread({
                    name: `multa-${datiUtente.nomeCognome.replace(/\s+/g, '-').toLowerCase().substring(0, 40)}`,
                    autoArchiveDuration: 1440,
                    type: ChannelType.PublicThread, // Thread Pubblico accessibile a tutti
                    reason: `Gestione pagamento multa per ${datiUtente.nomeCognome}`
                });

                await threadMulta.send({
                    content: `🔒 **Area Pubblica Pagamento Multa**\n<@${utente.id}>, puoi saldare la sanzione di **${soldi} €** cliccando il tasto sottostante.`,
                    embeds: [embedMultaCanale],
                    components: [rowPaga]
                });

                avviaTimerGestioneDebito(client, utente.id, soldi, threadMulta);
            }
            await interaction.editReply({ content: `✅ Verbale emesso con successo e thread pubblico creato!` });
        } catch (err) {
            console.error("Errore invio multa / creazione thread:", err);
            await interaction.editReply({ content: "⚠️ Errore durante l'emissione della multa." });
        }
    }
});

function avviaTimerGestioneDebito(client, userId, importo, thread) {
    setTimeout(async () => {
        try {
            const saldo = portafoglioUtenti.get(userId) || 0;
            if (saldo < importo) {
                const guild = thread.guild;
                const member = await guild.members.fetch(userId).catch(() => null);
                if (member) {
                    await member.roles.add(ID_RUOLO_RICERCATO_ARRESTABILE).catch(() => {});
                    await thread.send({ content: `⚠️ Sono passate **24 ore** senza pagamento. <@${userId}> ha ricevuto il ruolo di ricercato (<@&${ID_RUOLO_RICERCATO_ARRESTABILE}>)!` });
                    await member.send({ content: `⚠️ Sono trascorse 24 ore dalla multa e non hai pagato. Ora sei ricercato!` }).catch(() => {});
                }
            }
        } catch (e) {
            console.error("Errore timer 24h:", e);
        }
    }, 24 * 60 * 60 * 1000);

    setTimeout(async () => {
        try {
            const saldo = portafoglioUtenti.get(userId) || 0;
            if (saldo < importo) {
                portafoglioUtenti.set(userId, 0);
                const guild = thread.guild;
                const member = await guild.members.fetch(userId).catch(() => null);
                if (member) {
                    await thread.send({ content: `🚨 Mancato pagamento prolungato (3 giorni) per <@${userId}>: saldo azzerato a **0 €** e avviata la sospensione di patente, cittadinanza e porto d'armi.` });
                    await member.send({ content: `🚨 A causa dei giorni trascorsi senza saldare il debito, i tuoi fondi sono stati azzerati a 0 € e sono state sospese le tue autorizzazioni.` }).catch(() => {});
                }
            }
        } catch (e) {
            console.error("Errore timer giorni successivi:", e);
        }
    }, 3 * 24 * 60 * 60 * 1000);
}

async function cercaDatiAnagrafici(guild, targetUserId) {
    let nomeFallback = "Cittadino";
    try {
        const member = await guild.members.fetch(targetUserId);
        if (member) nomeFallback = member.displayName;
    } catch {}

    let dati = { nomeCognome: nomeFallback, codiceFiscale: "Non registrato" };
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
                if (msgTrovato.embeds?.length > 0) {
                    msgTrovato.embeds.forEach(emb => {
                        if (emb.description) testoDaAnalizzare += " " + emb.description;
                        if (emb.fields) emb.fields.forEach(f => testoDaAnalizzare += ` ${f.name} ${f.value}`);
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