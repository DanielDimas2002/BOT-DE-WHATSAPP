/**
 * Verifica se um usuário possui o nível de permissão exigido para executar um comando.
 * @param {Object} param0 - Parâmetros de validação de permissão.
 * @param {"member"|"admin"|"owner"} param0.type - Nível de permissão necessário.
 * @param {import('@whiskeysockets/baileys').WASocket} param0.socket - Instância do socket do Baileys.
 * @param {string} param0.userJid - JID do usuário que enviou o comando.
 * @param {string} param0.remoteJid - JID do chat (grupo ou conversa privada).
 * @returns {Promise<boolean>} - `true` se o usuário tiver permissão, `false` caso contrário.
 */
exports.checkPermission = async ({ type, socket, userJid, remoteJid }) => {
    // Comandos para membros comuns são liberados diretamente.
    if (type === "member") {
        return true;
    }

    // Permissões de admin ou dono só se aplicam a grupos.
    if (!remoteJid || !remoteJid.endsWith("@g.us")) {
        return false;
    }

    // Busca os metadados atualizados do grupo para consultar participantes e dono.
    const { participants, owner } = await socket.groupMetadata(remoteJid);

    // Normaliza o JID removendo identificador de dispositivo (ex.: :0) caso exista.
    const cleanUserJid = userJid?.replace(/:[0-9]+(?=@)/, "");
    const cleanOwnerJid = owner?.replace(/:[0-9]+(?=@)/, "");

    // Localiza o usuário na lista de participantes do grupo.
    const participant = participants.find((p) => {
        const cleanParticipantId = p.id?.replace(/:[0-9]+(?=@)/, "");
        return cleanParticipantId === cleanUserJid || p.id === userJid;
    });

    // Se o usuário não estiver no grupo, não possui permissão.
    if (!participant) {
        return false;
    }

    // Verifica se é dono do grupo ou superadmin.
    const isOwner =
        participant.id === owner ||
        (cleanOwnerJid && participant.id?.replace(/:[0-9]+(?=@)/, "") === cleanOwnerJid) ||
        participant.admin === "superadmin";

    // Verifica se é administrador comum do grupo.
    const isAdmin = participant.admin === "admin";

    if (type === "admin") {
        return isOwner || isAdmin;
    }

    if (type === "owner") {
        return isOwner;
    }

    return false;
};