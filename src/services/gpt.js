const { default: axios } = require("axios");
const https = require("https");
const { OPENAI_API_KEY } = require("../config");

// Contorna bloqueios de certificado SSL causados por proxy/antivírus em ambiente local;
// em produção, prefira remover ou configurar a cadeia de certificados corretamente
const httpsAgent = new https.Agent({
    rejectUnauthorized: false,
});

exports.gpt = async (content) => {
    // Impede chamadas sem token configurado
    if (!OPENAI_API_KEY) {
        throw new Error(
            "É necessário configurar a variável de ambiente OPENAI_API_KEY com seu token!"
        );
    }

    try {
        // Envia o prompt no formato esperado pelo endpoint de chat completions
        const { data } = await axios.post(
            "https://api.openai.com/v1/chat/completions",
            {
                model: "gpt-4o-mini",
                messages: [{ role: "user", content }],
            },
            {
                httpsAgent,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${OPENAI_API_KEY}`,
                },
            }
        );

        // Retorna apenas o texto gerado pela primeira opção da resposta
        return data.choices[0].message.content;
    } catch (error) {
        // Registra status e um resumo do corpo para facilitar o diagnóstico de falhas/bloqueios
        const status = error.response?.status;
        const rawBody =
            typeof error.response?.data === "string"
                ? error.response.data.replace(/\s+/g, " ").slice(0, 300)
                : JSON.stringify(error.response?.data || "").slice(0, 300);

        console.error("Erro GPT -> Status:", status, "| Resposta:", rawBody);
        throw error;
    }
};