"use strict";
const Services = {
    Account: require("../services/account.service"),
    Nfc: require("../services/nfc.service"),
    Settings: require("../services/settings.service"),
};
const Middleware = {
    Util: require("./util.middleware"),
};
const Constants = {
    Error: require("../constants/error.constant"),
};

const MONGO_DUPLICATE_KEY_CODE = 11000;

/**
 * @async
 * @function findById
 * @param {{body: {id: ObjectId}}} req
 * @param {*} res
 * @param {(err?) => void} next
 * @description Finds the tag req.body.id, and places it in req.body.nfcLink.
 */
async function findById(req, res, next) {
    const nfcLink = await Services.Nfc.findById(req.body.id);
    if (!nfcLink) {
        return next({
            status: 404,
            message: Constants.Error.NFC_404_MESSAGE,
            data: { id: req.body.id },
        });
    }

    req.body.nfcLink = nfcLink;
    return next();
}

/**
 * @async
 * @function findAll
 * @param {{body: {}}} req
 * @param {*} res
 * @param {(err?) => void} next
 * @description Finds every tag with its account's email, and places them in req.body.nfcLinks.
 */
async function findAll(req, res, next) {
    req.body.nfcLinks = await Services.Nfc.findAllWithEmail();
    return next();
}

/**
 * @async
 * @function assignNfcLink
 * @param {{body: {id: ObjectId, accountId?: ObjectId, email?: string}}} req
 * @param {*} res
 * @param {(err?) => void} next
 * @description Assigns the tag req.body.id to the account identified by req.body.accountId or
 * req.body.email, and places the updated tag in req.body.nfcLink. Never takes a tag from another account, or replaces an account's existing tag.
 */
async function assignNfcLink(req, res, next) {
    const { id, email } = req.body;

    const account = email
        ? await Services.Account.findByEmail(String(email).toLowerCase())
        : await Services.Account.findById(req.body.accountId);
    if (!account) {
        return next({
            status: 404,
            message: Constants.Error.ACCOUNT_404_MESSAGE,
            data: email ? { email: email } : { accountId: req.body.accountId },
        });
    }
    const accountId = account._id;

    let nfcLink;
    try {
        nfcLink = await Services.Nfc.assignToAccount(id, accountId);
    } catch (err) {
        if (err.code === MONGO_DUPLICATE_KEY_CODE) {
            return next({
                status: 409,
                message: Constants.Error.NFC_ACCOUNT_409_MESSAGE,
                data: { accountId: accountId },
            });
        }
        throw err;
    }

    if (!nfcLink) {
        // either the tag does not exist, or it belongs to another account
        const existing = await Services.Nfc.findById(id);
        return next({
            status: existing ? 409 : 404,
            message: existing
                ? Constants.Error.NFC_CLAIMED_409_MESSAGE
                : Constants.Error.NFC_404_MESSAGE,
            data: { id: id },
        });
    }

    req.body.nfcLink = nfcLink;
    return next();
}

/**
 * @async
 * @function unassignNfcLink
 * @param {{body: {id: ObjectId}}} req
 * @param {*} res
 * @param {(err?) => void} next
 * @description Unassigns the tag req.body.id, and places the updated tag in req.body.nfcLink. Succeeds if
 * the tag is already unassigned.
 */
async function unassignNfcLink(req, res, next) {
    const nfcLink = await Services.Nfc.unassign(req.body.id);
    if (!nfcLink) {
        return next({
            status: 404,
            message: Constants.Error.NFC_404_MESSAGE,
            data: { id: req.body.id },
        });
    }

    req.body.nfcLink = nfcLink;
    return next();
}

/**
 * @async
 * @function trackMeal
 * @param {{body: {id: ObjectId}}} req
 * @param {*} res
 * @param {(err?) => void} next
 * @description Records that the account assigned to the tag req.body.id has received the current meal, and
 * places the name of the meal in req.body.meal. Fails if no meal is being served, if the tag is not
 * assigned, or if the account has already received the meal.
 */
async function trackMeal(req, res, next) {
    const { id } = req.body;

    const nfcLink = await Services.Nfc.findById(id);
    if (!nfcLink || !nfcLink.accountId) {
        return next({
            status: nfcLink ? 409 : 404,
            message: nfcLink
                ? Constants.Error.NFC_UNASSIGNED_409_MESSAGE
                : Constants.Error.NFC_404_MESSAGE,
            data: { id: id },
        });
    }

    const settings = await Services.Settings.getSettings();
    const meal = settings && settings.currentMeal;
    if (!meal) {
        return next({
            status: 409,
            message: Constants.Error.MEAL_CLOSED_409_MESSAGE,
            data: { id: id },
        });
    }

    try {
        await Services.Nfc.trackMeal(nfcLink.accountId, meal);
    } catch (err) {
        if (err.code === MONGO_DUPLICATE_KEY_CODE) {
            return next({
                status: 409,
                message: Constants.Error.MEAL_409_MESSAGE,
                data: { accountId: nfcLink.accountId, meal: meal },
            });
        }
        throw err;
    }

    req.body.meal = meal;
    return next();
}

module.exports = {
    findById: Middleware.Util.asyncMiddleware(findById),
    findAll: Middleware.Util.asyncMiddleware(findAll),
    assignNfcLink: Middleware.Util.asyncMiddleware(assignNfcLink),
    unassignNfcLink: Middleware.Util.asyncMiddleware(unassignNfcLink),
    trackMeal: Middleware.Util.asyncMiddleware(trackMeal),
};
