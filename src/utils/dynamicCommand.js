const { verifyPrefix, hasTypeOrCommand } = require("../middlewares");
const { checkPermission } = require("../middlewares/checkPermission");
const { DangerError, WarningError, InvalidParameterError } = require("../erros"); 
const { findCommandImport } = require("../load"); 

/**
 * Executa dinamicamente o comando correspondente à mensagem recebida,
 * validando prefixo, existência, permissões e tratando erros customizados.
 * @param {Object} paramsHandler - Contexto e utilitários injetados pelo middleware/factory.
 * @param {string} paramsHandler.commandName - Nome normalizado do comando.
 * @param {string} paramsHandler.prefix - Prefixo utilizado na mensagem.
 * @param {Function} paramsHandler.sendWarningReply - Helper para enviar resposta de aviso.
 * @param {Function} paramsHandler.sendErrorReply - Helper para enviar resposta de erro.
 * @returns {Promise<void>}
 */

const {findCommandImport} = require(".");
exports.dynamicCommand = async (paramsHandler) => {
    const { commandName, prefix, sendWarningReply, sendErrorReply } = paramsHandler;

    // Localiza o tipo (permissão) e o módulo/handler do comando solicitado.
    const { type, command } = findCommandImport(commandName);

    // Ignora mensagens sem prefixo válido ou que não correspondam a um comando existente.
    if (!verifyPrefix(prefix) || !hasTypeOrCommand({ type, command })) {
        return;
    }

    // Verifica se o usuário tem permissão para executar esse tipo de comando.
    const hasPermission = await checkPermission({ type, ...paramsHandler });
    if (!hasPermission) {
        return sendErrorReply("Você não tem permissão para executar este comando!");
    }

    try {
        // Executa o comando passando todos os parâmetros e o nível de permissão.
        await command.handle({ ...paramsHandler, type });
    } catch (error) {
        console.error(error);

        if (error instanceof InvalidParameterError) {
            await sendWarningReply(`Parâmetros inválidos! ${error.message}`);
        } else if (error instanceof WarningError) {
            await sendWarningReply(error.message);
        } else if (error instanceof DangerError) {
            await sendErrorReply(error.message);
        } else {
            const currentCommandName = command?.name || commandName;
            await sendErrorReply(
                `Ocorreu um erro ao executar o comando ${currentCommandName}! O desenvolvedor foi notificado! 📋 *Detalhes:* ${error.message}`
            );
        }
    }
};