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
    // Extrai os dados diretamente da mensagem usando a função utilitária
    const { remoteJid, userJid, isReply } = extractDataFromMessage(webMessage);

    // Identifica o tipo de mídia usando a função baileyIs
    const isImage = baileyIs(webMessage, "image");
    const isVideo = baileyIs(webMessage, "video");
    const isSticker = baileyIs(webMessage, "sticker");

    return {
        socket,
        webMessage,
        remoteJid,
        userJid,
        isReply,
        isImage,
        isVideo,
        isSticker
    };
};