const { description, commnds, handle } = require("../_sample");
const {PREFIX} = require("../config");

module.exports = {
    name: "ping",
    description: "Verificar se o bot está online",
    commnds: ["ping"],
    usage: `${PREFIX}ping`,
    handle: async ({sendReply, sendReact}) => {
        await sendReact("🏓");
        await sendReply("🏓 Pong!")
    }
}