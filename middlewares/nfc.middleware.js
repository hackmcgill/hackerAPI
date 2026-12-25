"use strict";
const Services = {
    Account: require("../services/account.service"),
    Nfc: require("../services/nfc.service"),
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
 * @function assignNfcLink
 * @param {{body: {id: ObjectId, accountId: ObjectId}}} req
 * @param {*} res
 * @param {(err?) => void} next
 * @description Assigns the tag req.body.id to the account req.body.accountId, and places the updated
 * tag in req.body.nfcLink. Never takes a tag from another account, or replaces an account's existing tag.
 */
async function assignNfcLink(req, res, next) {
    const { id, accountId } = req.body;

    const account = await Services.Account.findById(accountId);
    if (!account) {
        return next({
            status: 404,
            message: Constants.Error.ACCOUNT_404_MESSAGE,
            data: { accountId: accountId },
        });
    }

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

module.exports = {
    findById: Middleware.Util.asyncMiddleware(findById),
    assignNfcLink: Middleware.Util.asyncMiddleware(assignNfcLink),
};
