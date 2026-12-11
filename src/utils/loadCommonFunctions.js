const { BOT_EMOJI } = require("../config");
const { extractDataFromMessage, baileyIs, download } = require("./index");
const fs = require("fs");
const {waitMessage} = require("../utils/messages");

/**
 * Carrega e retorna um conjunto de funções utilitárias comuns
 * vinculadas ao socket atual e à mensagem recebida.
 * @param {Object} param0 - Objeto contendo o socket e a mensagem web.
 * @param {import('@whiskeysockets/baileys').WASocket} param0.socket - Instância do socket do Baileys.
 * @param {Object} param0.webMessage - Objeto da mensagem recebida do WhatsApp.
 * @returns {Object} Um objeto contendo métodos auxiliares para interagir com o chat.
 */
exports.loadCommonFunctions = ({ socket, webMessage }) => {
    const { remoteJid, userJid, prefix, commandName, args, isReply, replyJid } =
        extractDataFromMessage(webMessage);

    // Identifica o tipo de mídia contida na mensagem (imagem, vídeo ou figurinha) usando a função baileyIs.
    const isImage = baileyIs(webMessage, "image");
    const isVideo = baileyIs(webMessage, "video");
    const isSticker = baileyIs(webMessage, "sticker");

    /**
     * Função auxiliar interna para realizar o download de uma imagem recebida.
     * @param {string} fileName - O nome que será dado ao arquivo salvo.
     * @returns {Promise<string|null>} - O caminho do arquivo salvo ou null.
     */
    const downloadImage = async (fileName) => {
        return await download(webMessage, fileName, "image", "png");
    };

    /**
     * Função auxiliar interna para realizar o download de uma figurinha (sticker) recebida.
     * @param {string} fileName - O nome que será dado ao arquivo salvo.
     * @returns {Promise<string|null>} - O caminho do arquivo salvo ou null.
     */
    const downloadSticker = async (fileName) => {
        return await download(webMessage, fileName, "sticker", "webp");
    };

    /**
     * Função auxiliar interna para realizar o download de um vídeo recebido.
     * @param {string} fileName - O nome que será dado ao arquivo salvo.
     * @returns {Promise<string|null>} - O caminho do arquivo salvo ou null.
     */
    const downloadVideo = async (fileName) => {
        return await download(webMessage, fileName, "video", "mp4");
    };

    /**
     * Envia uma mensagem de texto simples para o chat atual, prefixada com o emoji do bot.
     * @param {string} text - O conteúdo da mensagem de texto.
     * @returns {Promise<Object|undefined>} - O objeto de resposta do envio da mensagem.
     */
    const sendText = async (text) => {
        if (!remoteJid) return;
        return await socket.sendMessage(remoteJid, {
            text: `${BOT_EMOJI} ${text}`,
        });
    };

    /**
     * Envia uma mensagem respondendo (citando) a mensagem original recebida.
     * @param {string} text - O conteúdo da mensagem de resposta.
     * @returns {Promise<Object|undefined>} - O objeto de resposta do envio.
     */
    const sendReply = async (text) => {
        if (!remoteJid) return;
        return await socket.sendMessage(
            remoteJid,
            { text: `${BOT_EMOJI} ${text}` },
            { quoted: webMessage }
        );
    };

    /**
     * Envia uma reação com emoji para a mensagem recebida.
     * @param {string} emoji - O emoji que será usado na reação.
     * @returns {Promise<Object|undefined>} - O objeto de resposta da reação.
     */
    const sendReact = async (emoji) => {
        if (!remoteJid || !webMessage?.key) return;
        return await socket.sendMessage(remoteJid, {
            react: {
                text: emoji,
                key: webMessage.key,
            },
        });
    };

    /**
     * Reage à mensagem com um emoji de sucesso (✅).
     */
    const sendSuccessReact = async () => {
        return await sendReact("✅");
    };

    /**
     * Reage à mensagem com um emoji de espera/carregamento (⏳).
     */
    const sendWaitReact = async () => {
        return await sendReact("⏳");
    };

    /**
     * Reage à mensagem com um emoji de aviso (⚠️).
     */
    const sendWarningReact = async () => {
        return await sendReact("⚠️");
    };

    /**
     * Reage à mensagem com um emoji de erro (❌).
     */
    const sendErrorReact = async () => {
        return await sendReact("❌");
    };

    /**
     * Reage com sucesso e envia uma resposta citando o usuário.
     * @param {string} text - O texto da mensagem de sucesso.
     */
    const sendSuccessReply = async (text) => {
        await sendSuccessReact();
        return await sendReply(`Operação bem-sucedida ✅ ${text}`);
    };

    /**
     * Reage com espera e envia uma resposta de aviso para aguardar.
     * @param {string} text - O texto da mensagem de espera.
     */
    const sendWaitReply = async (text) => {
        await sendWaitReact();
        return await sendReply(`⏳ Aguarde! ${text || waitMessage}`);
    };

    /**
     * Reage com aviso e envia uma resposta de atenção.
     * @param {string} text - O texto da mensagem de aviso.
     */
    const sendWarningReply = async (text) => {
        await sendWarningReact();
        return await sendReply(`⚠️ Atenção! ${text}`);
    };

    /**
     * Reage com erro e envia uma resposta de falha.
     * @param {string} text - O texto da mensagem de erro.
     */
    const sendErrorReply = async (text) => {
        await sendErrorReact();
        return await sendReply(`❌ Erro! ${text}`);
    };

    /**
     * Envia uma figurinha (sticker) a partir de um arquivo local para o chat atual.
     * @param {string} file - O caminho do arquivo de figurinha no disco.
     * @returns {Promise<Object|undefined>} - O objeto de resposta do envio da figurinha.
     */
    const sendStickerFromFile = async (file) => {
        if (!remoteJid) return;
        return await socket.sendMessage(remoteJid, {
            sticker: fs.readFileSync(file),
        });
    };

    /**
     * Envia uma imagem a partir de um arquivo local para o chat atual.
     * @param {string} file - O caminho do arquivo de imagem no disco.
     * @returns {Promise<Object|undefined>} - O objeto de resposta do envio da imagem.
     */
    const sendImageFromFile = async (file) => {
        if (!remoteJid) return;
        return await socket.sendMessage(remoteJid, {
            image: fs.readFileSync(file),
        });
    };

    // Retorna todas as propriedades e funções consolidadas para os comandos
    return {
        socket,
        webMessage,
        remoteJid,
        userJid,
        prefix,
        commandName,
        args,
        isReply,
        isImage,
        isVideo,
        isSticker,
        replyJid,
        downloadImage,
        downloadSticker,
        downloadVideo,
        sendText,
        sendReply,
        sendImageFromFile,
        sendStickerFromFile,
        sendReact,
        sendSuccessReact,
        sendWaitReact,
        sendWarningReact,
        sendErrorReact,
        sendSuccessReply,
        sendWaitReply,
        sendWarningReply,
        sendErrorReply,
    };
};