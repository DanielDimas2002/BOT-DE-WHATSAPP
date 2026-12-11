const { PREFIX } = require("../../config");
const { gpt } = require("../../services/gpt");

module.exports = {
    name: "gpt",
    description: "Comandos de IA",
    commands: ["gpt"],
    usage: `${PREFIX}gpt com quantos paus se faz uma canoa?`,
    handle: async ({ sendSuccessReply, sendErrorReply, sendWaitReply, args }) => {
        // Junta os argumentos em uma única frase e remove espaços extras nas pontas
        const text = args.join(" ").trim();

        // Garante que o usuário enviou algum prompt antes de chamar a IA
        if (!text) {
            await sendErrorReply("Você precisa enviar um texto!");
            return;
        }

        // Avisa o usuário que a requisição está em andamento
        await sendWaitReply();

        // Consulta o serviço de IA e envia a resposta final no chat
        const responseText = await gpt(text);

        await sendSuccessReply(responseText);
    },
};