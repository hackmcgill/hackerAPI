"use strict";
const { body } = require("express-validator");
const VALIDATOR = require("./validator.helper");
const Constants = require("../../constants/general.constant");

module.exports = {
    createSettingsValidator: [
        VALIDATOR.dateValidator("body", "openTime", true),
        VALIDATOR.dateValidator("body", "closeTime", true),
        VALIDATOR.dateValidator("body", "confirmTime", true),
        VALIDATOR.booleanValidator("body", "isRemote", true),
        VALIDATOR.booleanValidator("body", "checkinOpen", true),
        VALIDATOR.booleanValidator("body", "registrationOpen", true),
        body("currentMeal")
            .optional()
            .isIn(["", ...Constants.MEALS])
            .withMessage("must be a known meal, or empty"),
    ],
};
