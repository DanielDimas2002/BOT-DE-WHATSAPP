/**
 * Erro customizado utilizado quando um comando ou função recebe parâmetros
 * inválidos, ausentes ou fora do formato esperado.
 * @extends Error
 */
class InvalidParameterError extends Error {
    /**
     * Cria uma nova instância de InvalidParameterError.
     * @param {string} message - Descrição do parâmetro inválido ou instrução de uso.
     */
    constructor(message) {
        // Chama o construtor da classe base Error com a mensagem informada.
        super(message);

        // Define o nome explícito do erro para diferenciar falhas de parâmetro de outros erros.
        this.name = "InvalidParameterError";

        // Garante que o stack trace aponte para o ponto onde o erro foi lançado.
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, InvalidParameterError);
        }
    }
}

module.exports = {
    InvalidParameterError,
};