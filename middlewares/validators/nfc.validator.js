"use strict";
const { body } = require("express-validator");
const VALIDATOR = require("./validator.helper");
const Constants = require("../../constants/general.constant");

module.exports = {
    // The account is identified by either its id or its email
    assignValidator: [
        VALIDATOR.mongoIdValidator("body", "accountId", true),
        VALIDATOR.regexValidator("body", "email", true, Constants.EMAIL_REGEX),
        body("accountId")
            .custom(
                (accountId, { req }) =>
                    Boolean(accountId) !== Boolean(req.body.email),
            )
            .withMessage("exactly one of accountId or email must be provided"),
    ],
};
