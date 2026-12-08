/**
 * Erro customizado utilizado para avisos ou condições de atenção não fatais
 * durante a execução de comandos ou fluxos do bot.
 * @extends Error
 */
class WarningError extends Error {
    /**
     * Cria uma nova instância de WarningError.
     * @param {string} message - Mensagem de aviso ou orientação exibida ao usuário/log.
     */
    constructor(message) {
        // Chama o construtor da classe base Error com a mensagem informada.
        super(message);

        // Define o nome explícito do erro para diferenciá-lo de falhas críticas ou de parâmetro.
        this.name = "WarningError";

        // Garante que o stack trace aponte para o ponto onde o erro foi instanciado.
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, WarningError);
        }
    }
}

module.exports = {
    WarningError,
};