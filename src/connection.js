// Importa as funções principais da biblioteca do Baileys para criar a conexão,
// gerenciar o estado de autenticação, buscar a versão mais recente e tratar desconexões.
const {
    default: makeWASocket,
    useMultiFileAuthState,
    fetchLatestBaileysVersion,
    DisconnectReason,
    Browsers,
    delay,
} = require("@whiskeysockets/baileys");

// Importa o módulo 'path' nativo do Node.js para manipular caminhos de diretórios e arquivos de forma segura.
const path = require("path");

// Importa o 'pino' para gerenciar e filtrar os logs gerados pelo Baileys no console.
const pino = require("pino");

// Importa funções utilitárias personalizadas do projeto (como leitura de input no terminal e limpeza de números).
const { question, onlyNumbers } = require("./utils");

/**
 * Inicia e mantém a conexão do bot com o WhatsApp usando o Baileys.
 * @returns {Promise<import('@whiskeysockets/baileys').WASocket>} - Instância do socket conectada.
 */
async function connect() {
    // Carrega ou cria o estado de autenticação multi-arquivo na pasta configurada para a sessão.
    const { state, saveCreds } = await useMultiFileAuthState(
        path.resolve(__dirname, "..", "..", "assets", "auth", "baileys")
    );

    // Solicita o número de telefone antes de abrir o socket quando a sessão ainda não está registrada.
    let phoneNumber = "";
    if (!state.creds.registered) {
        phoneNumber = await question("Informe o seu número de telefone: ");

        // Garante que haja dígitos numéricos válidos antes de prosseguir com o pareamento.
        if (!phoneNumber || !onlyNumbers(phoneNumber)) {
            throw new Error("Número de telefone inválido.");
        }
    }

    // Consulta a versão compatível mais recente do protocolo do WhatsApp.
    const { version } = await fetchLatestBaileysVersion();

    // Cria a instância do socket com autenticação, versão e configuração de navegador.
    const socket = makeWASocket({
        printQRInTerminal: false,
        version,
        logger: pino({ level: "error" }),
        auth: state,
        browser: Browsers.ubuntu("Chrome"),
        markOnlineOnConnect: true,
    });

    // Aguarda um breve intervalo após a criação do socket e solicita o código de pareamento.
    if (!state.creds.registered) {
        await delay(3000);
        const code = await socket.requestPairingCode(onlyNumbers(phoneNumber));
        console.log(`Código de pareamento: ${code}`);
    }

    // Monitora o estado da conexão para registrar abertura e reconectar em quedas não intencionais.
    socket.ev.on("connection.update", (update) => {
        const { connection, lastDisconnect } = update;

        if (connection === "open") {
            console.log("✅ Bot conectado com sucesso ao WhatsApp!");
        }

        if (connection === "close") {
            const shouldReconnect =
                lastDisconnect?.error?.output?.statusCode !==
                DisconnectReason.loggedOut;

            if (shouldReconnect) {
                connect();
            }
        }
    });

    // Persiste automaticamente as credenciais sempre que o Baileys atualiza o estado de autenticação.
    socket.ev.on("creds.update", saveCreds);

    return socket;
}

// Exporta a função 'connect' para ser utilizada na inicialização do bot.
exports.connect = connect;