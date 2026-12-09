// Importa o módulo nativo 'readline' do Node.js, 
// permitindo a interação com o usuário através da linha de comando (terminal).
const readline = require("readline");
const path = require("path");
const { writeFile } = require("fs/promises");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const { TEMP_DIR, COMMANDS_DIR } = require("../config");
const fs = require("fs");
const { commands } = require("../commands/_sample");

/**
 * Faz uma pergunta no terminal e aguarda a resposta do usuário de forma assíncrona.
 * @param {string} message - O texto da pergunta exibido no terminal.
 * @returns {Promise<string>} - Uma Promise que retorna a resposta digitada.
 */
exports.question = (message) => {
    // Cria a interface de leitura e escrita utilizando o fluxo padrão de entrada e saída.
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    // Retorna uma Promise para permitir o uso de async/await ao aguardar a entrada.
    return new Promise((resolve) => {
        // Exibe a pergunta e intercepta o momento em que o usuário pressiona Enter.
        rl.question(message, (answer) => {
            // Encerra a interface para liberar o processo do terminal.
            rl.close();
            // Retorna o valor digitado pelo usuário.
            resolve(answer);
        });
    });
};

/**
 * Remove tudo o que não for número de uma string.
 * @param {string} text - O texto original (ex: telefone com símbolos).
 * @returns {string} - Apenas os dígitos numéricos.
 */
exports.onlyNumbers = (text) => text.replace(/[^0-9]/g, "");

/**
 * Extrai e organiza os dados principais de uma mensagem recebida do WhatsApp.
 * @param {Object} webMessage - Objeto contendo os dados brutos da mensagem do Baileys.
 * @returns {Object} - Objeto estruturado com remetente, comando, argumentos e metadados.
 */
exports.extractDataFromMessage = (webMessage) => {
    // Identifica os diferentes tipos de texto possíveis em uma mensagem do Baileys.
    const textMessage = webMessage.message?.conversation;
    const extendedTextMessage = webMessage.message?.extendedTextMessage;
    const extendedTextMessageText = extendedTextMessage?.text;

    // Extrai legendas caso a mensagem contenha imagem ou vídeo.
    const imageMessageText = webMessage.message?.imageMessage?.caption;
    const videoMessageText = webMessage.message?.videoMessage?.caption;

    // Define qual é o conteúdo principal da mensagem, priorizando onde houver texto válido.
    const fullMessage = textMessage || extendedTextMessageText || imageMessageText || videoMessageText;

    // Se a mensagem não possuir texto ou legenda, retorna valores vazios para evitar falhas.
    if (!fullMessage) {
        return {
            remoteJid: null,
            userJid: null,
            prefix: null,
            commandName: null,
            isReply: false,
            args: [],
        };
    }

    // Verifica se a mensagem atual é uma resposta a outra mensagem (citação).
    const isReply = !!extendedTextMessage && !!extendedTextMessage.contextInfo?.quotedMessage;

    // Obtém o identificador (JID) de quem foi respondido, caso exista.
    const replyJid = (!!extendedTextMessage && !!extendedTextMessage.contextInfo?.participant)
        ? extendedTextMessage.contextInfo.participant
        : null;

    // Limpa o JID do usuário remetente, removendo caracteres extras de identificação de dispositivo.
    const userJid = webMessage?.key?.participant?.replace(/:[0-9][0-9]:[0-9]/g, "") || webMessage?.key?.remoteJid;

    // Divide a mensagem em partes: a primeira palavra é o comando e o restante são os argumentos.
    const [command, ...args] = fullMessage.split(" ");

    // Extrai o caractere inicial do comando (ex: '!', '/', '.').
    const prefix = command.charAt(0);

    // Remove o prefixo do comando, mantendo apenas o nome textual dele em letras minúsculas.
    const commandWithoutPrefix = command.replace(new RegExp(`^[${prefix}]+`), "");

    // Retorna um objeto consolidado com todas as informações importantes da mensagem.
    return {
        remoteJid: webMessage?.key?.remoteJid,
        prefix,
        userJid,
        replyJid,
        isReply,
        commandName: exports.formatCommand(commandWithoutPrefix),
        args: exports.splitByCharacters(args.join(" "), ["\\", "|", "/"])
    };
};

/**
 * Divide uma string em um array utilizando múltiplos caracteres delimitadores personalizados.
 * @param {string} str - A string de argumentos unida.
 * @param {Array<string>} characters - Lista de caracteres usados para quebrar o texto.
 * @returns {Array<string>} - Array de argumentos limpos e sem espaços vazios.
 */
exports.splitByCharacters = (str, characters) => {
    // Trata caracteres especiais de expressão regular (como barras invertidas).
    characters = characters.map((char) => (char === "\\" ? "\\\\" : char));
    const regex = new RegExp(`[${characters.join("")}]`);

    // Divide a string com base na regex, remove espaços excedentes e filtra itens vazios.
    return str
        .split(regex)
        .map((s) => s.trim())
        .filter(Boolean);
};

/**
 * Formata o texto do comando para o padrão padronizado (minúsculo e sem acentos).
 * @param {string} text - O nome cru do comando.
 * @returns {string} - O comando formatado.
 */
exports.formatCommand = (text) => {
    if (!text) return "";

    // Remove acentos, caracteres especiais e converte para letras minúsculas.
    return exports.removeAccentsAndSpecialCharacters(text.toLowerCase().trim());
};

/**
 * Remove caracteres especiais, espaços e símbolos, mantendo apenas letras (A–Z, a–z) e números (0–9).
 * @param {string} text - O texto original a ser filtrado.
 * @returns {string} - String contendo apenas caracteres alfanuméricos.
 */
exports.onlyLettersAndNumbers = (text) => {
    // Substitui qualquer caractere que não seja letra ASCII ou número por uma string vazia.
    return text.replace(/[^a-zA-Z0-9]/g, "");
};

/**
 * Remove acentos e caracteres diacríticos de uma string.
 * @param {string} text - O texto contendo acentos.
 * @returns {string} - O texto limpo sem acentuação.
 */
exports.removeAccentsAndSpecialCharacters = (text) => {
    if (!text) return "";

    // Utiliza a normalização NFD para separar as letras de seus acentos e os remove por regex.
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
};

/**
 * Verifica se a mensagem possui um determinado tipo de contexto/mídia.
 * @param {Object} webMessage - O objeto da mensagem do Baileys.
 * @param {string} context - O tipo de conteúdo (ex: "image", "video", "sticker").
 * @returns {boolean}
 */
exports.baileyIs = (webMessage, context) => {
    return !!exports.getContent(webMessage, context);
};

/**
 * Recupera o objeto de conteúdo específico da mensagem ou da mensagem citada.
 * @param {Object} webMessage - O objeto da mensagem do Baileys.
 * @param {string} context - O contexto da mídia (ex: "image", "video").
 * @returns {Object|undefined} - Objeto da mídia encontrada ou `undefined` se não existir.
 */
exports.getContent = (webMessage, context) => {
    // 1º tenta obter o conteúdo direto na mensagem atual (ex.: imageMessage, videoMessage);
    // 2º caso não exista, procura na mensagem citada/respondida dentro de contextInfo.
    return (
        webMessage.message?.[`${context}Message`] ||
        webMessage.message?.extendedTextMessage?.contextInfo?.quotedMessage?.[
            `${context}Message`
        ]
    );
};

/**
 * Realiza o download de uma mídia recebida (como imagem ou vídeo) e a salva temporariamente no disco.
 * @param {Object} webMessage - O objeto da mensagem do Baileys contendo a mídia.
 * @param {string} fileName - O nome que o arquivo salvo deverá ter.
 * @param {string} context - O tipo de conteúdo da mídia (ex: "image", "video").
 * @param {string} extension - A extensão do arquivo (ex: "png", "mp4").
 * @returns {Promise<string|null>} - Retorna o caminho do arquivo salvo, ou null se não houver mídia.
 */
exports.download = async (webMessage, fileName, context, extension) => {
    // Busca o conteúdo da mídia na mensagem ou na mensagem citada.
    const content = exports.getContent(webMessage, context);

    if (!content) {
        return null;
    }

    // Baixa o conteúdo utilizando o Baileys
    const stream = await downloadContentFromMessage(content, context);

    let buffer = Buffer.from([]);

    for await (const chunk of stream) {
        buffer = Buffer.concat([buffer, chunk]);
    }

    const filePath = path.resolve(TEMP_DIR, `${fileName}.${extension}`);

    // Salva o arquivo no caminho temporário correto
    await writeFile(filePath, buffer);

    return filePath;
};

/**
 * Busca e retorna o módulo de um comando específico e sua categoria (permissão)
 * a partir do nome formatado informado pelo usuário.
 * @param {string} commandName - Nome do comando já formatado (minúsculo e sem acentos).
 * @returns {{ type: string, command: Object|null }} - Tipo (pasta) e módulo do comando encontrado.
 */
exports.findCommandImport = (commandName) => {
    // Carrega todos os comandos mapeados por subdiretório (admin, member, owner).
    const commandImports = exports.readCommandsImports();

    let typeReturn = "";
    let targetCommandReturn = null;

    // Percorre cada categoria (ex.: "admin", "member", "owner") e sua lista de comandos.
    for (const [type, commands] of Object.entries(commandImports)) {
        if (!commands.length) {
            continue;
        }

        // Procura o comando cujo array `commands` (aliases) contenha o nome digitado.
        const targetCommand = commands.find((cmd) =>
            cmd.commands
                ?.map((alias) => exports.formatCommand(alias))
                .includes(commandName)
        );

        // Se encontrou, armazena a categoria e o objeto do comando e interrompe o loop.
        if (targetCommand) {
            typeReturn = type;
            targetCommandReturn = targetCommand;
            break;
        }
    }

    return {
        type: typeReturn,
        command: targetCommandReturn,
    };
};

/**
 * Lê dinamicamente todas as subpastas de comandos e importa os módulos válidos (.js ou .ts),
 * ignorando arquivos que começam com "_".
 * @returns {Object.<string, Array<Object>>} - Objeto mapeando cada pasta aos seus comandos importados.
 */
exports.readCommandsImports = () => {
    // Lista apenas os subdiretórios dentro da pasta principal de comandos.
    const subdirectories = fs
        .readdirSync(COMMANDS_DIR, { withFileTypes: true })
        .filter((directory) => directory.isDirectory())
        .map((directory) => directory.name);

    const commandImports = {};

    // Para cada subpasta, filtra os arquivos válidos e importa cada módulo.
    for (const subdir of subdirectories) {
        const subdirectoryPath = path.join(COMMANDS_DIR, subdir);

        const files = fs
            .readdirSync(subdirectoryPath)
            .filter(
                (file) =>
                    !file.startsWith("_") &&
                    (file.endsWith(".js") || file.endsWith(".ts"))
            )
            .map((file) => require(path.join(subdirectoryPath, file)));

        commandImports[subdir] = files;
    }

    return commandImports;
};