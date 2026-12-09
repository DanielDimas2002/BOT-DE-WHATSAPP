const {PREFIX} = require("../config");

module.exports = {
    name: "comando",
    description: "Descrição do comando",
    commnds: ["comando1", "comando2"],
    useage: `${PREFIX}comando`,
    handle: async ({}) => {
        // código do comando
    },
};