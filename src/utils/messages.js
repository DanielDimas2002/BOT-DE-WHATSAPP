// Importa o nome do bot e o prefixo dos comandos definidos no arquivo de configuração.
const { BOT_NAME, PREFIX } = require("../config");

// Mensagem padrão de espera exibida enquanto comandos mais demorados processam dados.
exports.waitMessage = "Carregando dados...";

/**
 * Gera e retorna o texto formatado do menu principal do bot,
 * incluindo data/hora atuais, prefixo e a lista de comandos disponíveis por categoria.
 * @returns {string} Mensagem estruturada do menu para envio no WhatsApp.
 */
exports.menuMessage = () => {
    // Captura a data e a hora exatas do momento em que o comando foi solicitado.
    const date = new Date();

    // Retorna a template string montada com as informações dinâmicas e os comandos.
    return `╭──▷ BEM VINDO! ◁──
│
│ • ${BOT_NAME}
│ • Data: ${date.toLocaleDateString("pt-br")}
│ • Hora: ${date.toLocaleTimeString("pt-br")}
│ • Prefixo: ${PREFIX}
│
╰──「🪐」──

╭──▷ ADMINS ◁──
│
│ • ${PREFIX}ban
│
╰──「⭐」──

╭──▷ MENU ◁──
│
│ • ${PREFIX}cep
│ • ${PREFIX}gpt
│ • ${PREFIX}ping
│ • ${PREFIX}sticker
│ • ${PREFIX}to-image
│
╰──「🚀」──`;
};