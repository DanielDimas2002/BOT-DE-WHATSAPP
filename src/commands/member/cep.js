// Importa o prefixo configurado para montar o exemplo de uso do comando.
const { PREFIX } = require("../../config");
// Importa a função de consulta de CEP da biblioteca correios-brasil.
const { consultarCep } = require("correios-brasil");

module.exports = {
    name: "cep",
    description: "Consulta CEP",
    commands: ["cep"],
    usage: `${PREFIX}cep 0000-000`,
    /**
     * Executa a consulta de endereço a partir do CEP informado nos argumentos.
     * @param {Object} params
     * @param {string[]} params.args - Argumentos enviados após o comando.
     * @param {Function} params.sendWarningReply - Envia mensagem de aviso no WhatsApp.
     * @param {Function} params.sendSuccessReply - Envia mensagem de sucesso no WhatsApp.
     */
    handle: async ({ args, sendWarningReply, sendSuccessReply }) => {
        // Pega o primeiro argumento informado após /cep.
        const cepSearch = args[0];

        // Valida se o CEP foi enviado e tem 8 dígitos (sem hífen) ou 9 caracteres (com hífen).
        if (!cepSearch || ![8, 9].includes(cepSearch.length)) {
            return sendWarningReply(
                "Você precisa informar um CEP válido para realizar a consulta."
            );
        }

        try {
            // Remove caracteres não numéricos antes de consultar o CEP.
            const cleanCep = cepSearch.replace(/\D/g, "");
            const response = await consultarCep(cleanCep);

            // Garante compatibilidade caso a resposta venha dentro de "data" ou direto no objeto.
            const data = response?.data || response;

            // Verifica se o CEP retornou dados válidos.
            if (!data || !data.cep) {
                await sendWarningReply("CEP não encontrado!");
                return;
            }

            // Extrai os campos principais do endereço retornado.
            const { cep, logradouro, complemento, bairro, localidade, uf, ibge } = data;

            // Envia os dados formatados de forma discreta no chat.
            await sendSuccessReply(`*Consulta de CEP*

• *CEP:* ${cep}
• *Logradouro:* ${logradouro || "-"}
• *Complemento:* ${complemento || "-"}
• *Bairro:* ${bairro || "-"}
• *Localidade:* ${localidade}
• *UF:* ${uf}
• *IBGE:* ${ibge}`);
        } catch (error) {
            // Propaga o erro para ser tratado pelo dynamicCommand.
            throw error;
        }
    },
};