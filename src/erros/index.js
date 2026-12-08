const { DangerError } = require("./DangerError");
const { InvalidParameterError } = require("./InvalidParameterError");
const { WarningError } = require("./WarningError");

/**
 * Centraliza e reexporta todas as classes de erro customizadas do bot.
 * @module errors
 */
module.exports = {
    DangerError,
    InvalidParameterError,
    WarningError,
};