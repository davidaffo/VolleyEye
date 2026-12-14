# Changelog di VolleyEye

Tutte le versioni registrate nella cronologia Git, dalla più recente alla più vecchia.
Le voci storiche riportano i messaggi originali dei commit e i relativi collegamenti; i salti di numerazione riflettono le versioni effettivamente presenti nel repository. Le date indicano la registrazione in Git, non una verifica della pubblicazione online.

Prima della versione 0.1.0 il progetto era già in sviluppo, ma non aveva una numerazione di release registrata.

## 0.25.4 — 2026-12-14

- Corretti gli errori a muro nel tabellino, che ora includono sia le invasioni sia i mani fuori.

## 0.25.3 — 2026-12-13

- Nel tabellino la sezione Muro mostra anche gli errori di invasione.
- I filtri delle due squadre in Analisi e Video mostrano i colori della squadra per distinguerle più facilmente.
- La scelta dell'alzatrice dopo un attacco include le giocatrici attive e i liberi, anche quando il libero è uscito dopo il punto.
- La formazione predefinita carica anche le giocatrici successive a una fuori rosa, mantenendo vuota la sua posizione.

## 0.25.2 — 2026-12-06

- La preparazione del primo set può essere chiusa e riaperta dal campo centrale, consentendo di modificare le squadre o uscire dalla partita prima di avviare il set.

## 0.25.1 — 2026-11-29

- Spostato il pulsante per aprire il video in una finestra vicino a «Carica video» nello scout live, liberando spazio nel riquadro video.

## 0.25.0 — 2026-11-25

- Corretta la schermata vuota durante la modifica video con il confronto tra giocatrici attivo.
- I filtri di analisi e video permettono di includere o escludere valori con tre clic, mantenendo le esclusioni nei preset video.
- In analisi video si può assegnare il tipo d'alzata per ruolo dell'attaccante agli attacchi filtrati alzati da palleggiatrici, usando anche le formazioni di partenza quando il ruolo non è disponibile.
- In analisi video è possibile assegnare ai soli attacchi filtrati un tipo d'alzata per ciascuna alzatrice.
- Le azioni registrano il ruolo svolto, mostrato nella scheda giocatrice e nel tabellino; per le partite precedenti viene usata anche la formazione di partenza.
- Aggiunta l'analisi degli errori d'attacco fuori, in rete e murati, con filtri dedicati anche nel video.
- Nell'analisi d'attacco i tabellini per tipo d'attacco e d'alzata usano le colonne e le metriche del riepilogo principale.
- Nell'analisi di più partite sono incluse sia le giocatrici della partita attuale sia quelle presenti soltanto nelle altre partite selezionate.

## 0.24.2 — 2026-11-24

- Possibilità di aprire i video locali in una finestra Picture-in-Picture, liberando spazio nell'interfaccia, e riportarli nell'app durante l'analisi e lo scouting.

## 0.24.1 — 2026-11-23

- In analisi la squadra si sceglie con pulsanti esclusivi; il tabellino mostra entrambe le squadre per impostazione predefinita.
- Nel tabellino le intestazioni della formazione di partenza hanno tutte lo stesso stile.

## 0.24.0 — 2026-11-23

- Corretto il passaggio tra continuazione dell'azione e battuta dopo gli attacchi nelle partite a doppia squadra.
- Corretto l'ingresso automatico del libero quando il centrale termina il turno di battuta.
- Corretto l'effetto evidenziato dei pulsanti di rotazione nella creazione della squadra.
- In analisi video la scelta dell'alzatore include tutta la rosa, anche le giocatrici non presenti nella formazione attuale.
- Il backup completo ora esporta e ripristina le impostazioni dello scout e le preferenze dell'applicazione.
- Aggiunta al tabellino degli attacchi la percentuale di errori sul totale degli attacchi.
- Nel confronto giocatrici è possibile selezionare anche una giocatrice della squadra avversaria.
- Nel tabellino a due squadre i totali e i set evidenziano in verde e rosso anche i valori dei fondamentali, con un'opzione per disattivare i colori.

## 0.23.2 — 2026-11-22

- Durante la partita è possibile mettere fuori rosa dalla modifica rapida le giocatrici senza eventi collegati; la casella è disabilitata per quelle protette e le attribuzioni restano corrette.
- Le annotazioni della partita si possono modificare dal registro eventi e dall'analisi video, conservando posizione e stato.
- In doppia squadra un attacco con valutazione / attende il muro dell'altra squadra anche con il flusso automatico disattivato, prima di attribuire il punto.
- In doppia squadra i pulsanti Punto ed Errore dell'avversaria permettono di scegliere la giocatrice o la squadra, come quelli della squadra nostra.
- Il registro eventi mantiene un'altezza utile e si può ridimensionare verticalmente anche sotto il campo; il riquadro vuoto delle traiettorie non viene più mostrato.
- In doppia squadra è possibile annullare la battuta parziale dalla ricezione avversaria anche dopo l'inserimento della traiettoria.
- Durante lo scout live la pagina non scorre più automaticamente quando si registrano azioni; il registro continua a scorrere al suo interno.
- L'importazione accetta anche squadre con tutte le giocatrici fuori rosa e protegge le squadre già archiviate con lo stesso nome.

## 0.23.1 — 2026-11-22

- La creazione di una squadra protegge quelle già salvate dalla sovrascrittura e mantiene il nome scelto usando il modello precompilato.

## 0.23.0 — 2026-11-19

- Nell'analisi video, il riquadro del filmato ha inizialmente le stesse dimensioni della tabella degli eventi.
- Apertura delle partite più rapida durante l'uso del server di sviluppo, anche con molti eventi.
- Un indicatore segnala il caricamento durante l'apertura di una partita.
- Rimosso l'avviso del browser che interrompeva il ricaricamento della pagina.
- I filtri dell'analisi video restano nella stessa posizione quando cambia il numero di eventi mostrati.
- Il pulsante Freeball avversaria è grigio, come gli altri pulsanti secondari.
- Nella finestra dei cambi, l'opzione Doppio cambio porta la rotazione alla posizione opposta alla conferma delle sostituzioni.
- Nella preparazione del set si può impostare la rotazione avversaria anche in modalità singola.
- Le modifiche nell’analisi video usano meno memoria per consentire l’annullamento, conservando fino a 30 operazioni.
- Durante la rilevazione da video, le skill aggiornano subito lo scout e la posizione video invariata non viene salvata ripetutamente.
- La registrazione delle skill aggiorna punteggio e analisi senza ripetere operazioni già eseguite.
- La tabella video ordinata richiede meno elaborazioni quando viene aggiornata durante la rilevazione.
- Il salvataggio della partita riduce copie e riletture inutili, anche quando l’archivio è ottimizzato.
- Nello scout live, la scelta di fondamentali e traiettorie evita ricalcoli inutili delle statistiche.
- Durante lo scout live il salvataggio evita anche la rilettura completa dell’archivio dopo ogni valutazione; le analisi non visibili vengono aggiornate all’apertura e il registro elabora solo gli eventi mostrati.
- Dopo ogni valutazione, lo scout aggiorna il registro senza ridisegnare inutilmente le righe, le celle e le tabelle non visibili.
- Durante lo scout live, le skill vengono salvate in modo incrementale, senza ricopiare tutta la partita a ogni valutazione; i dati restano recuperabili dopo la riapertura.
- La rilevazione live riutilizza le regole di punteggio finché non vengono modificate.

## 0.22.0 — 2026-11-18

- Aggiunto il pannello cloud per importare database da link, sincronizzare backup con Nextcloud e condividere un collegamento senza password.
- Uniformato il popup cloud agli altri popup e compattate le azioni del database.
- Riorganizzato il cloud con accesso guidato a Nextcloud e navigazione delle cartelle per importare, esportare e condividere i backup.
- Migliorati i messaggi di errore e la guida per risolvere i problemi di connessione a Nextcloud.
- La condivisione Nextcloud permette di scegliere il nome utente e il percorso della destinataria.
- Memorizzato nel browser l’indirizzo Nextcloud dopo una connessione riuscita.
- Ripristinata l’ultima cartella Nextcloud visitata per ciascun account.
- Consentita l’importazione diretta di un file Nextcloud condiviso anche quando non è possibile elencare la cartella.
- Migliorata la ricerca dei backup condivisi quando la cartella Nextcloud si trova in una posizione diversa nell’account destinatario.
- Migliorata la risposta dell’interfaccia e aggiunto lo stato di avanzamento durante l’importazione dei database.
- I backup scaricati da Nextcloud usano lo stesso importatore dei file locali, evitando copie aggiuntive.
- Aggiunta una schermata dedicata ai link Nextcloud condivisi, con il file indicato e la sola importazione.

## 0.21.2 — 2026-11-16

- Aggiunto il conteggio delle azioni giocate nel tabellino e nell’analisi individuale, basato sulle presenze registrate durante la partita.

## 0.21.1 — 2026-11-12

- Corretta la scomparsa delle giocatrici dal campo aprendo una partita o importando un backup dopo un'altra squadra o quella di esempio.
- Aggiunta una schermata di caricamento all’avvio, anche durante la preparazione dei dati demo, con possibilità di riprovare in caso di errore.
- Ripristinata esplicitamente la visualizzazione del footer durante le partite su desktop, mantenendolo nascosto solo in modalità mobile.

## 0.21.0 — 2026-11-10

- In modalità singola squadra è disponibile il comando Timeout avversaria, con il contatore dei timeout avversari rimanenti.
- Le partite salvate sono ordinate per data della partita, dalla più recente alla più vecchia, con quelle senza una data valida in fondo.
- Il reset dei dati, l’aggiornamento e l’avvio in sviluppo preservano database, impostazioni, cache e service worker delle altre app sulla stessa origine.
- VolleyEye usa il nuovo indirizzo https://volleyeye.davidaffo.com/, con risorse e installazione offline servite dalla radice del sito e archivio separato dalle altre app.
- Su mobile la navigazione usa un piccolo pulsante hamburger in alto a sinistra, con componente e stile condivisi con Impostazioni e Log, che restano in basso e non compare più l’etichetta fissa con il nome della partita; il footer è nascosto dentro una partita, anche in modalità mobile test.
- Rimossa la scritta sopra i tasti per forzare la prossima skill: i comandi sono allineati a quelli del libero e occupano meno spazio verticale su desktop e mobile, per entrambe le squadre.
- Rimossa la dicitura «sost. libero» dai nomi dei giocatori sostituiti dal libero, per entrambe le squadre.
- Le schedine dei liberi in panchina e dei giocatori sostituiti hanno la stessa altezza degli altri comandi della riga, con testo centrato e allineamento uniforme su desktop e mobile; i nomi lunghi vengono abbreviati con puntini senza scorrimento orizzontale e restano leggibili per intero nel suggerimento al passaggio del mouse.

## 0.20.7 — 2026-11-08

- I dati di annullamento, inclusi quelli dei vecchi cambi set, vengono eliminati quando si termina una partita; il pulsante «Ottimizza spazio» nel menu Debug pulisce tutte le partite, compatta l’archivio locale e condivide le foto duplicate, mantenendo compatti anche i salvataggi successivi.
- I backup salvano ogni foto una sola volta e un unico elenco delle squadre, eliminando le copie ridondanti e mantenendo il ripristino dei backup precedenti.
- I backup compattano gli eventi e le traiettorie, evitano la copia della partita aperta e i rientri superflui e rimuovono i dati di annullamento delle partite terminate, mantenendo il ripristino dei backup precedenti.

## 0.20.6 — 2026-11-06

- Aggiunte annotazioni separate dagli eventi, inseribili durante la partita dal tasto blu “Aggiungi nota” nella rete tramite popup, con set e punteggio e indicate nel log da una riga blu compatta con icona; in analisi video un pulsante con contatore apre il popup dedicato per consultarle, raggiungere il video, risolverle o eliminarle.

## 0.20.5 — 2026-11-06

- Le modifiche vengono raccolte durante lo sviluppo in un file di appoggio; il comando release le trasferisce nel changelog e svuota il file automaticamente, senza richiedere note da inserire a mano.

## 0.20.4 — 2026-11-06

- Aggiunto il changelog consultabile dal footer, con lo storico completo delle versioni registrate e le novità più recenti in cima.
- La procedura di release aggiorna automaticamente lo storico e richiede le note delle modifiche.

## 0.20.3 — 2026-11-06

- fixed some calculations on tables ([e10c418](https://github.com/davidaffo/VolleyEye/commit/e10c418320ac084c82c27c6b2ad1226a7f48e1b2)).

## 0.20.2 — 2026-11-04

- fixed popup dimensions ([b09410a](https://github.com/davidaffo/VolleyEye/commit/b09410a029b931a0e03ad0ecd02eda581855bb4b)).
- dev and serve differentiation ([e52e7d3](https://github.com/davidaffo/VolleyEye/commit/e52e7d38884582472c411f62113e75a2db5e30d3)).

## 0.20.1 — 2026-10-31

- better usage of space on ui ([37fc572](https://github.com/davidaffo/VolleyEye/commit/37fc572be39008f5413fb20e0096b54f71e08e60)).

## 0.20.0 — 2026-10-31

- version update ([f831aca](https://github.com/davidaffo/VolleyEye/commit/f831aca2483380002157d3489beb950bb09593f8)).

## 0.19.23 — 2026-10-19

- first part of react conversion ([6d52a4e](https://github.com/davidaffo/VolleyEye/commit/6d52a4efd72d3725ab683ab887466925f12f7b60)).
- more refactoring ([38133e6](https://github.com/davidaffo/VolleyEye/commit/38133e6961e2e397154b49c479a6ed084289f542)).
- Complete React UI consolidation and remove obsolete rendering code ([1637ed1](https://github.com/davidaffo/VolleyEye/commit/1637ed1855fba80ea2530b71afc3d5be0f8e410a)).
- finished conversion ([79c4d77](https://github.com/davidaffo/VolleyEye/commit/79c4d77d7dcfde70f89f89582bed5ef7b7b90e72)).

## 0.19.20 — 2026-10-12

- Complete React controls and runtime lifecycle ([662dc85](https://github.com/davidaffo/VolleyEye/commit/662dc85934f2455d2308a5d69bb1d610e327cd8a)).

## 0.19.19 — 2026-10-12

- Migrate video controls, scout options and court portals to React ([719f191](https://github.com/davidaffo/VolleyEye/commit/719f191d9534532e5c53e5cebc6b82573b9fb9e1)).

## 0.19.18 — 2026-10-10

- React migration checkpoint: core UI, analysis and Pages build ([30204cf](https://github.com/davidaffo/VolleyEye/commit/30204cfdc7e9de726ba86cb1b8b112af445e4a92)).
- direct video download ([ffbe065](https://github.com/davidaffo/VolleyEye/commit/ffbe06536396ce2e90c14ab36ca8af289fb5e6f9)).

## 0.19.17 — 2026-10-26

- better video analysis instruments ([40f6da4](https://github.com/davidaffo/VolleyEye/commit/40f6da4c7ab4e1cd6044cc00af5f383bf935acea)).

## 0.19.16 — 2026-10-25

- various bugfixes ([765f6e8](https://github.com/davidaffo/VolleyEye/commit/765f6e87ae949d1168cd87004b7aab91a417faf9)).

## 0.19.15 — 2026-10-23

- better undo ([5edecc2](https://github.com/davidaffo/VolleyEye/commit/5edecc2bd42526d67efe6ba2349bc8d9d4c158e5)).

## 0.19.14 — 2026-10-19

- version udpate ([c14387e](https://github.com/davidaffo/VolleyEye/commit/c14387e560722e3ced88d19d891c9d9062b9f80d)).

## 0.19.13 — 2026-10-03

- unified team logic ([e1f8fbf](https://github.com/davidaffo/VolleyEye/commit/e1f8fbf0eaa5c5c229241b1c85d08f73d8ed2204)).
- 8 substitutions ([de8c850](https://github.com/davidaffo/VolleyEye/commit/de8c85075c6ef296cb7310c89ece9f0c4ae00c7a)).
- fixed bench update bug ([bd1cedc](https://github.com/davidaffo/VolleyEye/commit/bd1cedcac735f0799d29c71e3f4559df50980a40)).
- UI Fixes ([fe67103](https://github.com/davidaffo/VolleyEye/commit/fe6710359d5db4a89349200c1894a7b0e4d63799)).

## 0.19.12 — 2026-10-02

- dvw imports fixing ([e1038ce](https://github.com/davidaffo/VolleyEye/commit/e1038ce69c264bd96220f69387bef04d052e8c77)).

## 0.19.11 — 2026-09-30

- better print ([b87f34a](https://github.com/davidaffo/VolleyEye/commit/b87f34ab97c070de5a7a8edab85634a2c88ab5bd)).

## 0.19.10 — 2026-09-30

- better sheet ([1e27969](https://github.com/davidaffo/VolleyEye/commit/1e279690ee1c4a04e10f411ce44783d542b2b434)).

## 0.19.9 — 2026-09-30

- fixed trajectories ([73b8a64](https://github.com/davidaffo/VolleyEye/commit/73b8a6424dfe637c1a8154606f950ee69ea2a2fc)).

## 0.19.8 — 2026-09-30

- default theme dark ([023c113](https://github.com/davidaffo/VolleyEye/commit/023c113dc25e36b190931baf56bf67d5ad8375a7)).

## 0.19.7 — 2026-09-26

- total per sets in details ([764d6fb](https://github.com/davidaffo/VolleyEye/commit/764d6fb5b54b6f283ea27e4e26a7a61753747f22)).

## 0.19.6 — 2026-09-26

- added color keys ([53ca3a9](https://github.com/davidaffo/VolleyEye/commit/53ca3a9b7efe13a4bd81540cc555973e2ecfe5bf)).

## 0.19.5 — 2026-09-25

- metrics calculation explained in the manual ([2e8a75b](https://github.com/davidaffo/VolleyEye/commit/2e8a75b93af8a09d9dfdf141a65aebc73654be85)).

## 0.19.4 — 2026-09-24

- fixed database memory problem ([8a8656d](https://github.com/davidaffo/VolleyEye/commit/8a8656d30646c082bdb38283a0d6de20df1db21c)).

## 0.19.3 — 2026-09-24

- data volley import fixed ([867b6ea](https://github.com/davidaffo/VolleyEye/commit/867b6ea7495d5be2dd0c9a7918ee53bedf5009b7)).

## 0.19.2 — 2026-09-24

- fixed colors ([ebb91c1](https://github.com/davidaffo/VolleyEye/commit/ebb91c13a8cb3dbe67b0827337fe720a39ad4b30)).
- arrow position ([9998ad3](https://github.com/davidaffo/VolleyEye/commit/9998ad370e9c6890f706b7d7df6bb7d62a196476)).

## 0.19.1 — 2026-09-24

- fixed import with new flow ([94c9d1a](https://github.com/davidaffo/VolleyEye/commit/94c9d1a75c3cf81bc88a95db7ff6654fe6903bcb)).

## 0.19.0 — 2026-09-23

- team merge ([1e49fbf](https://github.com/davidaffo/VolleyEye/commit/1e49fbf5ba73744ac9e696c02115aa6ffdc407a1)).

## 0.18.6 — 2026-09-23

- automatic release number update ([9afb4b2](https://github.com/davidaffo/VolleyEye/commit/9afb4b20e3526dac2cef0e22ab74aebd9b737a57)).

## 0.18.5 — 2026-09-23

- match management redesign ([da8022c](https://github.com/davidaffo/VolleyEye/commit/da8022cf82f346f4ec13362f624d72aa85589fff)).

## 0.18.4 — 2026-09-23

- added more attack filters ([4a24c39](https://github.com/davidaffo/VolleyEye/commit/4a24c39a0d9f6af890a5fae386f7a554fb4e84a4)).

## 0.18.3 — 2026-09-23

- fixed opponent bugs ([068690a](https://github.com/davidaffo/VolleyEye/commit/068690ab3440a8f0488350d2bf3c93d36b7e2058)).
- sync version ([35e0368](https://github.com/davidaffo/VolleyEye/commit/35e0368cfc65175fa975d6c918dd5fa6cf933987)).

## 0.18.2 — 2026-09-20

- better video cut encoding ([516484e](https://github.com/davidaffo/VolleyEye/commit/516484e5f242e9502be6ec9b7e1594d2ddb7777b)).
- better compression ([aefb84f](https://github.com/davidaffo/VolleyEye/commit/aefb84f8997b7fb9ceec84552bf665c8a45e40e7)).
- mobile video analysis ([09e56a3](https://github.com/davidaffo/VolleyEye/commit/09e56a313047d04e5aefe06236f9640c6d8af436)).
- fixed opponent bugs ([e4893dc](https://github.com/davidaffo/VolleyEye/commit/e4893dcafcde05c9a8645209e11d297a7ae64631)).

## 0.18.1 — 2026-09-20

- better light theme ([eb0adeb](https://github.com/davidaffo/VolleyEye/commit/eb0adeb1b455ca7d4180a12d8656b7431d7d6664)).

## 0.18.0 — 2026-09-20

- match management refactor ([36b41f4](https://github.com/davidaffo/VolleyEye/commit/36b41f4a5b0f995b1173004b2a44a04a85893560)).

## 0.17.0 — 2026-09-19

- version update ([c3671a1](https://github.com/davidaffo/VolleyEye/commit/c3671a1ed57a686d5e86e795e6edac01b3c5d7fa)).

## 0.16.40 — 2026-09-19

- better photos in analysis ([04ede47](https://github.com/davidaffo/VolleyEye/commit/04ede473395616d6212a7d13e9abce91f74c0b15)).

## 0.16.39 — 2026-09-19

- major review and bugfixing, better gui ([7b265c5](https://github.com/davidaffo/VolleyEye/commit/7b265c5b241644fb2a230a7eb8a786a44a0c5f5c)).

## 0.16.31 — 2026-09-19

- code refactoring ([63d4a39](https://github.com/davidaffo/VolleyEye/commit/63d4a39a7422d272733990889c1ef7f092532510)).

## 0.16.30 — 2026-09-18

- bugfix on interface ([8e10670](https://github.com/davidaffo/VolleyEye/commit/8e10670f1767c4838d9a317745a84e1e2b5c046f)).
- fixed dig slash error ([e1767d7](https://github.com/davidaffo/VolleyEye/commit/e1767d7206a7b748ff057c50807a5b5af8fa3c28)).

## 0.16.28 — 2026-09-18

- various fixes ([b227d28](https://github.com/davidaffo/VolleyEye/commit/b227d2855cd6e30e71e06dabd8b3f90d21e6938b)).

## 0.16.22 — 2026-09-17

- fixed setter problem ([e4bcf65](https://github.com/davidaffo/VolleyEye/commit/e4bcf6502feef3006d3494945904dd2f23874911)).
- update ([d5fb332](https://github.com/davidaffo/VolleyEye/commit/d5fb3326a3d72ad966e1ef655c76165c6104ac0a)).
- removed new match old string ([18bb4ed](https://github.com/davidaffo/VolleyEye/commit/18bb4edcbe3862c0411f3e7e7d3e77c0ed59a678)).

## 0.16.21 — 2026-09-17

- gui fixes ([796c7e8](https://github.com/davidaffo/VolleyEye/commit/796c7e806e19e9e1e9dad95206573054cb116894)).

## 0.16.17 — 2026-09-17

- more interface personalization ([7764c98](https://github.com/davidaffo/VolleyEye/commit/7764c98961d076c5c6f7525d7aa583b372bb2391)).

## 0.16.12 — 2026-09-17

- gui can now be resized ([b2aba8c](https://github.com/davidaffo/VolleyEye/commit/b2aba8c8feb04388a480ad611516bfa3c2ac299a)).

## 0.16.11 — 2026-09-17

- fixed video in double team ([7d91641](https://github.com/davidaffo/VolleyEye/commit/7d91641ab5784a585c41828b89c30df0ee180895)).

## 0.16.9 — 2026-09-16

- added distribution numbers ([39b0db8](https://github.com/davidaffo/VolleyEye/commit/39b0db89f0031df9c8057d1916f0f60b851efd17)).

## 0.16.8 — 2026-09-16

- better markdown, removed ! block ([8098969](https://github.com/davidaffo/VolleyEye/commit/8098969b3298e01a472c0e8c248e44fb5f134b8f)).

## 0.16.7 — 2026-09-16

- fixed slash and serve bugs ([1ec5f3d](https://github.com/davidaffo/VolleyEye/commit/1ec5f3d82a33b2d5bd2401f3f5557e8f29befa8c)).

## 0.16.4 — 2026-09-09

- bugfix e testing ([15930d7](https://github.com/davidaffo/VolleyEye/commit/15930d70eb80ec5a26aff7ed48c24522f7072bf3)).

## 0.16.1 — 2026-09-09

- added bug report button ([3b78db8](https://github.com/davidaffo/VolleyEye/commit/3b78db8070efa5355e47c7f2f5f047aecef4562f)).

## 0.16.0 — 2026-05-08

- added printable analysis ([242a3de](https://github.com/davidaffo/VolleyEye/commit/242a3de7fa7a9ecbaf7caf659b4b7809c2a8bc45)).
- manual.md update ([882a16d](https://github.com/davidaffo/VolleyEye/commit/882a16dc471ce11e6d7fb47a9e38c9a94f9a02b7)).
- rebranding ([061c818](https://github.com/davidaffo/VolleyEye/commit/061c818d3e914575ea1369e7c7a148fb718df0f0)).
- added ga4 ([dbf410c](https://github.com/davidaffo/VolleyEye/commit/dbf410ca475b1c34c0a8f6bbea5b4603f389bd90)).
- Revise README for open source and feature updates ([34b9f41](https://github.com/davidaffo/VolleyEye/commit/34b9f4153132cd535558b7bd90eacd4961e34366)).
- Add usage link for VolleyEye application ([1a52280](https://github.com/davidaffo/VolleyEye/commit/1a52280fb5ebb4dc3cae3e440a8884a0f2ee5f82)).
- added google analytics tags ([67a1971](https://github.com/davidaffo/VolleyEye/commit/67a1971490c0d4397996c99a89936c106c2ee3f2)).
- added demo match ([bbbdc9b](https://github.com/davidaffo/VolleyEye/commit/bbbdc9b494412a64e4a5c5d27e6d9c51bc2e1c2a)).

## 0.15.1 — 2026-05-07

- fixed tooltip bug on play by play ([8a32961](https://github.com/davidaffo/VolleyEye/commit/8a329614a312120509a1966c8489b275141b6631)).

## 0.15.0 — 2026-05-01

- pdf and ocr read camp3 module ([e5d650a](https://github.com/davidaffo/VolleyEye/commit/e5d650a557d5cae9426f452a31c04e6e78fe3788)).
- better camp3 import ([def98af](https://github.com/davidaffo/VolleyEye/commit/def98af111442006e2682b889db7942912ebfa18)).

## 0.14.1 — 2026-05-01

- can import database from download url and not only raw files ([35f93ac](https://github.com/davidaffo/VolleyEye/commit/35f93ac2bee897c73c0c8346506e831087dfb807)).
- todo update ([6649073](https://github.com/davidaffo/VolleyEye/commit/6649073165ba3dacf7d1cbb0e5b3ff449a6e7166)).

## 0.14.0 — 2026-05-01

- opponent rotation in single team mode ([6680a7e](https://github.com/davidaffo/VolleyEye/commit/6680a7ec04f9504479018703da4328c6ec6a425a)).

## 0.13.0 — 2026-04-30

- added play by play ([ef2ca87](https://github.com/davidaffo/VolleyEye/commit/ef2ca875c106e27bcbd1de3e04bb656947614ce2)).

## 0.12.0 — 2026-04-30

- added players photo ([cdb440c](https://github.com/davidaffo/VolleyEye/commit/cdb440c04b763795c0f074cba1a86175758fe71d)).
- Delete .codex ([62fce0e](https://github.com/davidaffo/VolleyEye/commit/62fce0e9670ff63bd77df80eb7572efba1b578e1)).

## 0.11.3 — 2026-03-22

- fixed freeball bug ([131f2da](https://github.com/davidaffo/VolleyEye/commit/131f2da0d257b9b2f2b3cd26d1d7d109a98596d7)).
- added analysis section ([7c55823](https://github.com/davidaffo/VolleyEye/commit/7c55823e3f1cc31424c74368ca260219c6739cca)).
- added video section ([4963a1e](https://github.com/davidaffo/VolleyEye/commit/4963a1e9a3f1513294a5cb99b171e65de88cda68)).

## 0.11.2 — 2026-03-22

- fixed delete app data bug ([75dd12e](https://github.com/davidaffo/VolleyEye/commit/75dd12e878526ee857edfdb8788617cbe9433c02)).

## 0.11.1 — 2026-03-19

- better interface ([2ca777f](https://github.com/davidaffo/VolleyEye/commit/2ca777f7458da913eea9dfea42f781b229a33f45)).
- fix export ([b1f544d](https://github.com/davidaffo/VolleyEye/commit/b1f544d767adadc5e25ef3242359d9ad10dc8069)).
- first manual draft ([7b608fc](https://github.com/davidaffo/VolleyEye/commit/7b608fcd8d4c772b03323987f7634e3b0e25dd74)).
- added accents ([0ff311a](https://github.com/davidaffo/VolleyEye/commit/0ff311a30f2f1b6234222d8b0c9d8c8730675ac8)).
- manual in docs folder ([f4f2604](https://github.com/davidaffo/VolleyEye/commit/f4f2604bdf73565035361f9de4d447880f986389)).
- markdown rendering ([291d2cb](https://github.com/davidaffo/VolleyEye/commit/291d2cbdc08a3061a2dd0f12ffe636468ed0efad)).
- manual update ([c950319](https://github.com/davidaffo/VolleyEye/commit/c950319a5defc8ac0cbf3f18a736a075aab121e1)).
- added codex ([96fbce0](https://github.com/davidaffo/VolleyEye/commit/96fbce055fc330185b301f25f6946309a6bd679b)).
- manual update ([0357644](https://github.com/davidaffo/VolleyEye/commit/0357644c717aea9d6759044827b7ea5573cbee0e)).
- manual update ([beedb08](https://github.com/davidaffo/VolleyEye/commit/beedb0843b3c1394317cc213470cbfe3c03bbc60)).

## 0.11.0 — 2026-03-19

- todo update and version sync ([b61d06b](https://github.com/davidaffo/VolleyEye/commit/b61d06b2e3e0351a78b67db662974e29eafbe241)).
- todo update ([b295a60](https://github.com/davidaffo/VolleyEye/commit/b295a60bf664b2ef0b7fb1f32a4586b7227194f2)).
- todo update ([736dee0](https://github.com/davidaffo/VolleyEye/commit/736dee0652c863713f5bf861190b5cfeb516bf0c)).
- fixed edit button ([6f8420b](https://github.com/davidaffo/VolleyEye/commit/6f8420b1eb1a263e8c555d468d8e924ded859d46)).
- less space between voices ([b1f28b4](https://github.com/davidaffo/VolleyEye/commit/b1f28b43b24aab17423b4f12bca1366f5f90b866)).
- interface refactoring ([394c38f](https://github.com/davidaffo/VolleyEye/commit/394c38f02f40a6a80af2a09e08eef0e9d464fdd7)).
- auto libero fix ([29472bf](https://github.com/davidaffo/VolleyEye/commit/29472bf46246c53691ba935fa9605875d6fc325f)).
- fixed auto rotation ([ebb71c0](https://github.com/davidaffo/VolleyEye/commit/ebb71c024f3066b1ebc48767e71e61a3e4ff6181)).

## 0.10.5 — 2026-03-19

- implemented freeball as skill ([d18a0b5](https://github.com/davidaffo/VolleyEye/commit/d18a0b50dd625694c864e19ee81d4c8412755419)).
- better freeball and fixed errors ([5fb2e6c](https://github.com/davidaffo/VolleyEye/commit/5fb2e6c7796456b5b8ee5048dad79473dcf3abfe)).
- more datavolley integrations ([4310711](https://github.com/davidaffo/VolleyEye/commit/43107119cf13b6249d7769045d61316f7284763a)).
- better export and fixes on dvw format ([8066457](https://github.com/davidaffo/VolleyEye/commit/80664571614242979379610394c736f5cc6e8852)).
- implemented bar for code input ([7c6885a](https://github.com/davidaffo/VolleyEye/commit/7c6885a41a08689dbfca330f53188541ae9f2385)).
- added code breakdown and manual page ([1711b34](https://github.com/davidaffo/VolleyEye/commit/1711b34a28f0a2254316a64d2c6efd8f4a7f888f)).
- better prediction ([5fe5fe8](https://github.com/davidaffo/VolleyEye/commit/5fe5fe8618d16be02c809adf392690637bae99d7)).
- added serve receive compound ([7d1dbbd](https://github.com/davidaffo/VolleyEye/commit/7d1dbbd19e689a1f513c8f4619d99f109dc35266)).

## 0.10.4 — 2026-03-14

- added export to dvw ([262493b](https://github.com/davidaffo/VolleyEye/commit/262493b4478d2de246656b1f48e17d79fc7390be)).
- dvw import function ([9cce4b4](https://github.com/davidaffo/VolleyEye/commit/9cce4b4a5dfce807f1a63ee369c1052a4b4ce195)).
- fixed attack mapping ([3ee5211](https://github.com/davidaffo/VolleyEye/commit/3ee52115b1e5c6df3c0f6b59b9a40ace22f2172d)).
- fixed team import ([eb7979b](https://github.com/davidaffo/VolleyEye/commit/eb7979bfac9d3dfc084aae3908cd4960d98add7b)).
- better parser ([93f2685](https://github.com/davidaffo/VolleyEye/commit/93f2685c8b12430318501c482ce56f08df9328cc)).

## 0.10.3 — 2026-03-11

- colored comparison on setters ([aea532c](https://github.com/davidaffo/VolleyEye/commit/aea532c6edfe417ec5b5e2fe646121441ac9d7fc)).
- updated gitignore ([7cd1e84](https://github.com/davidaffo/VolleyEye/commit/7cd1e84e3e49a256a9d550300984ef4ffc97b00a)).
- todo update ([32c0595](https://github.com/davidaffo/VolleyEye/commit/32c059506841d914b1d536a295aff1ed70ba2026)).
- added datavolley code rules ([a873d14](https://github.com/davidaffo/VolleyEye/commit/a873d140088de89b36be0c4ab71d5386ab832f5a)).

## 0.10.2 — 2026-03-11

- more set details ([39ec429](https://github.com/davidaffo/VolleyEye/commit/39ec429beface45b76bcce0b77c025585590e7bc)).

## 0.10.1 — 2026-03-09

- solved quick listener bug ([921eff0](https://github.com/davidaffo/VolleyEye/commit/921eff0104e4d8c0a7ecec076890de74932b8e3d)).

## 0.10.0 — 2026-03-09

- added attack type comparator ([0b7ac20](https://github.com/davidaffo/VolleyEye/commit/0b7ac2010fd262cfd0235f934710b15450347fef)).

## 0.9.0 — 2026-03-09

- player comparator ([201f9c8](https://github.com/davidaffo/VolleyEye/commit/201f9c8bf888d46305e34d66c76318e48c8b83e8)).

## 0.8.0 — 2026-03-09

- fixed export bug and various bugs ([c28ad96](https://github.com/davidaffo/VolleyEye/commit/c28ad96b0e3a9fd44ff0330cf51b9096c2781779)).

## 0.7.4 — 2026-03-09

- quick attack type in video analysis ([a55358a](https://github.com/davidaffo/VolleyEye/commit/a55358ac25965dbb102f25f9f7ff39724fd66046)).

## 0.7.2 — 2026-03-09

- better graphs ([bc8eb78](https://github.com/davidaffo/VolleyEye/commit/bc8eb78ed108440a154ea07e8257a8aba993295c)).

## 0.7.0 — 2026-03-09

- added score analysis ([94153d4](https://github.com/davidaffo/VolleyEye/commit/94153d4ba581ed43353c7a4092c583b2a7af2764)).

## 0.6.3 — 2026-03-09

- alternated serve fix ([57964d1](https://github.com/davidaffo/VolleyEye/commit/57964d1466f9c65d2dc9113bdedfecda63028ae4)).
- todo update ([0b61960](https://github.com/davidaffo/VolleyEye/commit/0b61960ed69343c6dfb0ecbcc187a57dfd9a495d)).

## 0.6.2 — 2026-03-09

- added team editor in scout live ([529131c](https://github.com/davidaffo/VolleyEye/commit/529131c4ea2cbd59659bdf455959fafc37872da5)).

## 0.6.1 — 2026-03-09

- fix secondo libero ([deecfe6](https://github.com/davidaffo/VolleyEye/commit/deecfe68e4b35d8dfe5c868c1e41a333a83e6a38)).

## 0.6.0 — 2026-03-09

- expandible video ([11baf1b](https://github.com/davidaffo/VolleyEye/commit/11baf1b56375299b5b057316abdc40926182de4e)).

## 0.5.6 — 2026-03-02

- version updated ([1ccb550](https://github.com/davidaffo/VolleyEye/commit/1ccb550f867f1d96e9c2bb7982fb3b72bfa73c10)).
- added opp errors column ([63c5e7c](https://github.com/davidaffo/VolleyEye/commit/63c5e7c6c6c12f810a5989dd1081dfc75b8b1b63)).

## 0.5.5 — 2026-03-02

- video contain mode ([e5ad6b6](https://github.com/davidaffo/VolleyEye/commit/e5ad6b67fc8fbb4f6a80d0c3930e1cd449789860)).
- fixed some critical bugs and memory problems ([bf14b6e](https://github.com/davidaffo/VolleyEye/commit/bf14b6e17e8c371f6ab542799a5639f3ac0e9943)).

## 0.5.4 — 2026-02-26

- more efficient plots ([47b1bf8](https://github.com/davidaffo/VolleyEye/commit/47b1bf8cd2354d834d769dbe83fa5134718e4e0b)).

## 0.5.3 — 2026-02-26

- plots on more games ([675dbe1](https://github.com/davidaffo/VolleyEye/commit/675dbe180775f468e88814cfec9274f8fbb49757)).

## 0.5.2 — 2026-02-26

- plot colors fixed ([33e5bf6](https://github.com/davidaffo/VolleyEye/commit/33e5bf6c6126b34ef93481cf356f3be794b58de6)).

## 0.5.1 — 2026-02-26

- better plots ([befeb76](https://github.com/davidaffo/VolleyEye/commit/befeb7673116e35e822184cb65a91aa14f78de11)).

## 0.5.0 — 2026-02-26

- plots with skills metrics ([7bad4fc](https://github.com/davidaffo/VolleyEye/commit/7bad4fc999edbc0014827b71183547c4d18f2935)).
- todo update ([796f311](https://github.com/davidaffo/VolleyEye/commit/796f3116c26f247913380d538d49eea12dc19116)).

## 0.4.6 — 2026-02-26

- teams cannot be renamed ([e1faa09](https://github.com/davidaffo/VolleyEye/commit/e1faa0948beed016c39943c4e77dd111acc20f1f)).

## 0.4.5 — 2026-02-26

- fixed youtube controls ([6e89ab8](https://github.com/davidaffo/VolleyEye/commit/6e89ab8a912a4a28c8b1ce5331e6e62648848bff)).

## 0.4.4 — 2026-02-26

- fixed flow on manual override ([e4a4e5c](https://github.com/davidaffo/VolleyEye/commit/e4a4e5cfe5c9957b949c928eec56bc5ce18cf075)).

## 0.4.3 — 2026-02-26

- fixed block bug ([b3db2d4](https://github.com/davidaffo/VolleyEye/commit/b3db2d48357b4982739ac22440c27f679617b527)).

## 0.4.2 — 2026-02-25

- rename filters ([cd942e0](https://github.com/davidaffo/VolleyEye/commit/cd942e05d863682c2f528b4c22f2f12990154646)).

## 0.4.1 — 2026-02-22

- added team error button and bugfixes ([dc4ec82](https://github.com/davidaffo/VolleyEye/commit/dc4ec829215f9405cbe86399f4936330afa81948)).
- todo update ([d1f49bb](https://github.com/davidaffo/VolleyEye/commit/d1f49bb9bf5dc38574a26d83164dd2894fc29276)).
- todo update ([d2a756e](https://github.com/davidaffo/VolleyEye/commit/d2a756eb17c43ebbdff4d0ceac270eab19ea55eb)).
- removed rot column ([be795e0](https://github.com/davidaffo/VolleyEye/commit/be795e0721f067379f522f88a9d49531f32c2c5a)).

## 0.4.0 — 2026-02-16

- filter presets completely implemented ([84af032](https://github.com/davidaffo/VolleyEye/commit/84af0326a555f81374782b9aaddd118f2b68a783)).
- todo update ([f540df7](https://github.com/davidaffo/VolleyEye/commit/f540df7fd02ea296964792a5714bd922e4f41d8a)).

## 0.3.14 — 2026-02-10

- fixed bottom interface ([f1b7ffd](https://github.com/davidaffo/VolleyEye/commit/f1b7ffd999bd3bbf2b5e2fc0cbf080397d06f2d7)).
- interface code refactoring ([e6c0a98](https://github.com/davidaffo/VolleyEye/commit/e6c0a9815dc10f35e5d4aadf3cf999b1fce595d9)).
- removed todo button ([02df015](https://github.com/davidaffo/VolleyEye/commit/02df0151f5c2219e91ac5d49bb7a8fd50b6d3cab)).
- filter interface more compact ([c7e686b](https://github.com/davidaffo/VolleyEye/commit/c7e686b26619af1617f5c8f8e34ec15c9f40eb7f)).
- added filter presets ([eaf40af](https://github.com/davidaffo/VolleyEye/commit/eaf40afc5f37665a0abd79a87825622cabb8f71a)).

## 0.3.13 — 2026-02-10

- fixed html export ([e603e10](https://github.com/davidaffo/VolleyEye/commit/e603e100a796003713124b678c65c4f4a532cafb)).
- fixed error court position ([980882b](https://github.com/davidaffo/VolleyEye/commit/980882b47f08ecde6475b76ff5a2feb817da9f8c)).
- better layout ([d4f5cf1](https://github.com/davidaffo/VolleyEye/commit/d4f5cf128a1a5edc207185b9180ddc74650cf941)).

## 0.3.12 — 2026-02-09

- added error offset ([39b5ec6](https://github.com/davidaffo/VolleyEye/commit/39b5ec6ef4ffa174b6647e3293b473785c1c8d2b)).

## 0.3.11 — 2026-02-09

- bugfix undo e block interface ([98839c4](https://github.com/davidaffo/VolleyEye/commit/98839c4f1cc8f8ae33789f88a1d4ea6b2b30197b)).
- fixed block button ([6bfd2a7](https://github.com/davidaffo/VolleyEye/commit/6bfd2a712c0197b42abcc271b89d5e3bab594b48)).

## 0.3.10 — 2026-02-09

- added better error interface ([505ca79](https://github.com/davidaffo/VolleyEye/commit/505ca79e860d17f17ae66e6b2c5eb8507431654e)).

## 0.3.8 — 2026-02-09

- better interface ([9a77c81](https://github.com/davidaffo/VolleyEye/commit/9a77c8145f05374dd0fec344741c7932e7a69d2c)).

## 0.3.6 — 2026-02-09

- fixed force serve bug ([7102c2c](https://github.com/davidaffo/VolleyEye/commit/7102c2c807986cf7f65dd81f21afe727f3c3466d)).

## 0.3.5 — 2026-02-09

- better video scout interface ([f7c2478](https://github.com/davidaffo/VolleyEye/commit/f7c2478aeb7857b018078a18661b15ae4c694a6e)).

## 0.3.1 — 2026-02-09

- restored commit hash ([a68d433](https://github.com/davidaffo/VolleyEye/commit/a68d4337a4e8e118301ee621a217a76f393a31cd)).

## 0.3.0 — 2026-02-09

- better block button ([b8a2205](https://github.com/davidaffo/VolleyEye/commit/b8a2205177af41fcace19949838e9826c825b1b4)).

## 0.2.0 — 2026-02-09

- added freeball button for opponent in single squad ([1f9f8ce](https://github.com/davidaffo/VolleyEye/commit/1f9f8ce10807f71d2464e6e66f97e8b027b2868c)).

## 0.1.0 — 2026-02-09

- added footer ([d428633](https://github.com/davidaffo/VolleyEye/commit/d428633e04f64e16883000412cc290e844fc324c)).
- double bar fix ([9e16eb7](https://github.com/davidaffo/VolleyEye/commit/9e16eb7cda056b03758ba83ed505bd68f6c91669)).
- version editor centralized ([0cc8445](https://github.com/davidaffo/VolleyEye/commit/0cc84459409418a1785b4e696c9085aa3dda56d3)).

