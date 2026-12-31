"use strict";
const VALIDATOR = require("./validator.helper");
const Constants = require("../../constants/general.constant");

module.exports = {
    newAccountValidator: [
        VALIDATOR.stringValidator("body", "firstName", false),
        VALIDATOR.stringValidator("body", "lastName", false),
        VALIDATOR.pronounValidator("body", "pronoun", false),
        VALIDATOR.stringValidator("body", "gender", false),
        VALIDATOR.regexValidator("body", "email", false, Constants.EMAIL_REGEX),
        VALIDATOR.alphaArrayValidator("body", "dietaryRestrictions", false),
        VALIDATOR.stringValidator("body", "gender", false),
        VALIDATOR.passwordValidator("body", "password", false),
        VALIDATOR.jwtValidator(
            "header",
            "token",
            process.env.JWT_CONFIRM_ACC_SECRET,
            true
        ),
        VALIDATOR.ageValidator("body", "age", false),
        VALIDATOR.phoneNumberValidator("body", "phoneNumber", true),
        VALIDATOR.stringValidator("body", "linkedIn", true)
    ],
    updateAccountValidator: [
        VALIDATOR.stringValidator("body", "firstName", true),
        VALIDATOR.stringValidator("body", "lastName", true),
        VALIDATOR.pronounValidator("body", "pronoun", true),
        VALIDATOR.stringValidator("body", "gender", true),
        VALIDATOR.regexValidator("body", "email", true, Constants.EMAIL_REGEX),
        VALIDATOR.alphaArrayValidator("body", "dietaryRestrictions", true),
        VALIDATOR.stringValidator("body", "gender", true),
        VALIDATOR.ageValidator("body", "age", true),
        VALIDATOR.phoneNumberValidator("body", "phoneNumber", true),
        VALIDATOR.stringValidator("body", "linkedIn", true).optional()
    ],
    inviteAccountValidator: [
        VALIDATOR.regexValidator("body", "email", false, Constants.EMAIL_REGEX),
        VALIDATOR.enumValidator(
            "body",
            "accountType",
            Constants.EXTENDED_USER_TYPES,
            false
        )
    ]
};
