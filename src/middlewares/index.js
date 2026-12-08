const { PREFIX } = require("../config");

/**
 * Verifica se o prefixo informado corresponde ao prefixo oficial configurado no bot.
 * @param {string} prefix - Prefixo extraído da mensagem recebida.
 * @returns {boolean} - `true` se for igual ao `PREFIX` configurado, `false` caso contrário.
 */
exports.verifyPrefix = (prefix) => PREFIX === prefix;

/**
 * Valida se um objeto de comando possui tanto o tipo (`type`) quanto a função/handler (`command`).
 * @param {Object} param0 - Estrutura do comando encontrado.
 * @param {string|null|undefined} param0.type - Categoria/permissão do comando (ex.: "member", "admin", "owner").
 * @param {Function|Object|null|undefined} param0.command - Módulo ou função responsável por executar o comando.
 * @returns {boolean} - `true` se ambos existirem e forem válidos, `false` caso contrário.
 */
exports.hasTypeOrCommand = ({ type, command }) => Boolean(type && command);