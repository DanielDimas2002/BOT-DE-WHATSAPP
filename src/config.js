// Importa o módulo nativo 'path' do Node.js para lidar com caminhos de diretórios e arquivos de forma segura.
const path = require('path');

// Define o emoji padrão que será usado nas mensagens e respostas do bot.
exports.BOT_EMOJI = "🤖";

// Define o nome oficial do bot.
exports.BOT_NAME = "Ultron";

// Armazena o número de telefone do bot (pode ser configurado posteriormente).
exports.BOT_NUMBER = "";

// Define o caminho absoluto para o diretório onde os comandos do bot serão armazenados.
exports.COMMANDS_DIR = path.resolve(__dirname, "commands");

// Define e exporta o tempo de espera (timeout) por evento em milissegundos (500ms).
exports.TIMEOUT_IN_MILLISECONDS_BY_EVENT = 500;

// Define e exporta o prefixo padrão usado para acionar os comandos do bot.
exports.PREFIX = "/";

// Define o caminho absoluto para o diretório temporário onde arquivos de mídia (como imagens e áudios) serão salvos.
exports.TEMP_DIR = path.resolve(__dirname, "..", "assests", "temp");

// Armazena a chave de API da OpenAI (caso vá integrar recursos de Inteligência Artificial).
exports.OPENAI_API_KEY = "";