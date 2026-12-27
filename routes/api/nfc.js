"use strict";
const express = require("express");

const Controllers = {
    Nfc: require("../../controllers/nfc.controller"),
};
const Middleware = {
    Validator: {
        /* Insert the require statement to the validator file here */
        Nfc: require("../../middlewares/validators/nfc.validator"),
        RouteParam: require("../../middlewares/validators/routeParam.validator"),
    },
    parseBody: require("../../middlewares/parse-body.middleware"),
    Auth: require("../../middlewares/auth.middleware"),
    Nfc: require("../../middlewares/nfc.middleware"),
};
const Services = {
    Nfc: require("../../services/nfc.service"),
};

module.exports = {
    activate: function (apiRouter) {
        const nfcRouter = express.Router();

        /**
         * @api {get} /nfc/ get all NFC tags
         * @apiName getNfcLinks
         * @apiGroup Nfc
         * @apiVersion 3.1.4
         *
         * @apiSuccess {string} message Success message
         * @apiSuccess {object[]} data All tags. accountId and email are null if the tag is unassigned. Only email is null if the tag's account no longer exists.
         * @apiSuccessExample {object} Success-Response:
         *      {
         *          "message": "NFC tag retrieval successful.",
         *          "data": [{
         *              "id": "5bff4d736f86be0a41badb91",
         *              "accountId": "5bff2a35e533b0f6562b4998",
         *              "email": "abc@def.com"
         *          }]
         *      }
         * @apiPermission Administrator
         */
        nfcRouter
            .route("/")
            .get(
                Middleware.Auth.ensureAuthenticated(),
                Middleware.Auth.ensureAuthorized(),
                Middleware.Nfc.findAll,
                Controllers.Nfc.showNfcLinks,
            );

        /**
         * @api {patch} /nfc/assign/:id assign an NFC tag to an account
         * @apiName assignNfcLink
         * @apiGroup Nfc
         * @apiVersion 3.1.4
         * @apiDescription Assigns a registered tag to an account. Fails if the tag belongs to another account, or if the account already has a different tag. Repeating a successful request succeeds.
         *
         * @apiParam (param) {ObjectId} id NfcLink id
         * @apiParam (body) {ObjectId} [accountId] The id of the account to assign the tag to. Exactly one of accountId or email is required.
         * @apiParam (body) {string} [email] The email of the account to assign the tag to
         *
         * @apiSuccess {string} message Success message
         * @apiSuccess {object} data NfcLink object
         * @apiSuccessExample {object} Success-Response:
         *      {
         *          "message": "NFC tag assignment successful.",
         *          "data": {
         *              "id": "5bff4d736f86be0a41badb91",
         *              "accountId": "5bff2a35e533b0f6562b4998",
         *              "createdAt": "2027-01-10T14:00:00.000Z",
         *              "updatedAt": "2027-01-16T14:00:00.000Z"
         *          }
         *      }
         *
         * @apiError {string} message Error message
         * @apiError {object} data Details of the error
         * @apiErrorExample {object} Error-Response:
         *      {"message": "NFC tag is already assigned to another account", "data": {"id": "5bff4d736f86be0a41badb91"}}
         * @apiPermission Administrator
         * @apiPermission Hackboard
         * @apiPermission Volunteer
         */
        nfcRouter
            .route("/assign/:id")
            .patch(
                Middleware.Validator.RouteParam.idValidator,
                Middleware.Auth.ensureAuthenticated(),
                Middleware.Auth.ensureAuthorized([Services.Nfc.findById]),
                Middleware.Validator.Nfc.assignValidator,
                Middleware.parseBody.middleware,
                Middleware.Nfc.assignNfcLink,
                Controllers.Nfc.assignedNfcLink,
            );

        /**
         * @api {patch} /nfc/unassign/:id unassign an NFC tag
         * @apiName unassignNfcLink
         * @apiGroup Nfc
         * @apiVersion 3.1.4
         * @apiDescription Removes a tag from the account it is assigned to. Succeeds if the tag is already unassigned.
         *
         * @apiParam (param) {ObjectId} id NfcLink id
         *
         * @apiSuccess {string} message Success message
         * @apiSuccess {object} data NfcLink object
         * @apiSuccessExample {object} Success-Response:
         *      {
         *          "message": "NFC tag unassignment successful.",
         *          "data": {
         *              "id": "5bff4d736f86be0a41badb91",
         *              "accountId": null,
         *              "createdAt": "2027-01-10T14:00:00.000Z",
         *              "updatedAt": "2027-01-16T14:00:00.000Z"
         *          }
         *      }
         *
         * @apiError {string} message Error message
         * @apiError {object} data Details of the error
         * @apiErrorExample {object} Error-Response:
         *      {"message": "NFC tag not found", "data": {"id": "5bff4d736f86be0a41badb91"}}
         * @apiPermission Administrator
         */
        nfcRouter
            .route("/unassign/:id")
            .patch(
                Middleware.Validator.RouteParam.idValidator,
                Middleware.Auth.ensureAuthenticated(),
                Middleware.Auth.ensureAuthorized([Services.Nfc.findById]),
                Middleware.parseBody.middleware,
                Middleware.Nfc.unassignNfcLink,
                Controllers.Nfc.unassignedNfcLink,
            );

        /**
         * @api {post} /nfc/meal/:id track a meal for the holder of an NFC tag
         * @apiName trackMeal
         * @apiGroup Nfc
         * @apiVersion 3.1.4
         * @apiDescription Tracks the currentMeal in the settings. Fails if no meal is being served, if the tag is not assigned, or if its account has already received the meal.
         *
         * @apiParam (param) {ObjectId} id NfcLink id
         *
         * @apiSuccess {string} message Success message
         * @apiSuccess {object} data The meal that was tracked
         * @apiSuccessExample {object} Success-Response:
         *      {"message": "Meal tracking successful.", "data": {"meal": "Saturday Lunch"}}
         *
         * @apiError {string} message Error message
         * @apiError {object} data Details of the error
         * @apiErrorExample {object} Error-Response:
         *      {"message": "NFC tag is not assigned to an account", "data": {"id": "5bff4d736f86be0a41badb91"}}
         * @apiPermission Administrator
         * @apiPermission Hackboard
         * @apiPermission Volunteer
         */
        nfcRouter
            .route("/meal/:id")
            .post(
                Middleware.Validator.RouteParam.idValidator,
                Middleware.Auth.ensureAuthenticated(),
                Middleware.Auth.ensureAuthorized([Services.Nfc.findById]),
                Middleware.parseBody.middleware,
                Middleware.Nfc.trackMeal,
                Controllers.Nfc.trackedMeal,
            );

        /**
         * @api {get} /nfc/:id get an NFC tag
         * @apiName getNfcLink
         * @apiGroup Nfc
         * @apiVersion 3.1.4
         *
         * @apiParam (param) {ObjectId} id NfcLink id
         *
         * @apiSuccess {string} message Success message
         * @apiSuccess {object} data NfcLink object. accountId is null if the tag is unclaimed.
         * @apiSuccessExample {object} Success-Response:
         *      {
         *          "message": "NFC tag retrieval successful.",
         *          "data": {
         *              "id": "5bff4d736f86be0a41badb91",
         *              "accountId": "5bff2a35e533b0f6562b4998",
         *              "createdAt": "2027-01-10T14:00:00.000Z",
         *              "updatedAt": "2027-01-16T14:00:00.000Z"
         *          }
         *      }
         *
         * @apiError {string} message Error message
         * @apiError {object} data Details of the error
         * @apiErrorExample {object} Error-Response:
         *      {"message": "NFC tag not found", "data": {"id": "5bff4d736f86be0a41badb91"}}
         * @apiPermission Administrator
         * @apiPermission Hackboard
         * @apiPermission Volunteer
         */
        nfcRouter
            .route("/:id")
            .get(
                Middleware.Validator.RouteParam.idValidator,
                Middleware.Auth.ensureAuthenticated(),
                Middleware.Auth.ensureAuthorized([Services.Nfc.findById]),
                Middleware.parseBody.middleware,
                Middleware.Nfc.findById,
                Controllers.Nfc.showNfcLink,
            );

        apiRouter.use("/nfc", nfcRouter);
    },
};
