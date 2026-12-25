"use strict";
const VALIDATOR = require("./validator.helper");

module.exports = {
    assignValidator: [VALIDATOR.mongoIdValidator("body", "accountId", false)],
};
