const { extractDataFromMessage, baileyIs } = require('./utils'); // Ajuste o caminho se necessário

/**
 * Carrega e retorna um conjunto de funções utilitárias comuns 
 * vinculadas ao socket atual e à mensagem recebida.
 * @param {Object} param0 - Objeto contendo o socket e a mensagem web.
 * @param {import('@whiskeysockets/baileys').WASocket} param0.socket - Instância do socket do Baileys.
 * @param {Object} param0.webMessage - Objeto da mensagem recebida do WhatsApp.
 * @returns {Object} Um objeto contendo métodos auxiliares para interagir com o chat.
 */
exports.loadCommonFunctions = ({ socket, webMessage }) => {
    // Extrai os dados principais da mensagem (remetente, JID, se é resposta, etc.) usando a função utilitária.
    const { remoteJid, userJid, isReply } = extractDataFromMessage(webMessage);

    // Identifica o tipo de mídia contida na mensagem (imagem, vídeo ou figurinha) usando a função baileyIs.
    const isImage = baileyIs(webMessage, "image");
    const isVideo = baileyIs(webMessage, "video");
    const isSticker = baileyIs(webMessage, "sticker");

    /**
     * Função auxiliar interna para realizar o download de uma imagem recebida.
     * @param {Object} webMessage - O objeto da mensagem contendo a imagem.
     * @param {string} fileName - O nome que será dado ao arquivo salvo.
     * @returns {Promise<string|null>} - O caminho do arquivo salvo ou null.
     */
    const downloadImage = async (webMessage, fileName) => {
        return await download(webMessage, fileName, "image", "png");
    };

    /**
     * Função auxiliar interna para realizar o download de uma figurinha (sticker) recebida.
     * @param {Object} webMessage - O objeto da mensagem contendo a figurinha.
     * @param {string} fileName - O nome que será dado ao arquivo salvo.
     * @returns {Promise<string|null>} - O caminho do arquivo salvo ou null.
     */
    const downloadSticker = async (webMessage, fileName) => {
        return await download(webMessage, fileName, "sticker", "webp");
    };

    /**
     * Função auxiliar interna para realizar o download de um vídeo recebido.
     * @param {Object} webMessage - O objeto da mensagem contendo o vídeo.
     * @param {string} fileName - O nome que será dado ao arquivo salvo.
     * @returns {Promise<string|null>} - O caminho do arquivo salvo ou null.
     */
    const downloadVideo = async (webMessage, fileName) => {
        return await download(webMessage, fileName, "video", "mp4");
    };

    // Retorna um objeto consolidado contendo o socket, os dados da mensagem e as funções de download e verificação.
    return {
        socket,
        webMessage,
        remoteJid,
        userJid,
        isReply,
        isImage,
        isVideo,
        isSticker,
        downloadImage,
        downloadSticker,
        downloadVideo
    };
};