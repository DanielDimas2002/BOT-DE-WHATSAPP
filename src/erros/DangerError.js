/**
 * Erro customizado utilizado para falhas críticas ou situações de perigo/risco
 * durante a execução de comandos ou fluxos do bot.
 * @extends Error
 */
class DangerError extends Error {
    /**
     * Cria uma nova instância de DangerError.
     * @param {string} message - Descrição detalhada do erro ocorrido.
     */
    constructor(message) {
        // Chama o construtor da classe base Error com a mensagem informada.
        super(message);

        // Define o nome explícito do erro para facilitar identificação em logs e tratamentos.
        this.name = "DangerError";

        // Garante que o stack trace aponte para o ponto onde o erro foi instanciado.
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, DangerError);
        }
    }
}

module.exports = {
    DangerError,
};