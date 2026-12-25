"use strict";
const VALIDATOR = require("./validator.helper");

module.exports = {
    createSettingsValidator: [
        VALIDATOR.dateValidator("body", "openTime", true),
        VALIDATOR.dateValidator("body", "closeTime", true),
        VALIDATOR.dateValidator("body", "confirmTime", true),
        VALIDATOR.booleanValidator("body", "isRemote", true),
        VALIDATOR.booleanValidator("body", "checkinOpen", true),
        VALIDATOR.booleanValidator("body", "registrationOpen", true),
    ],
};
