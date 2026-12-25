"use strict";
const NfcLink = require("../models/nfclink.model");
const logger = require("./logger.service");

/**
 * @function findById
 * @param {ObjectId} id
 * @return {DocumentQuery} The document query will resolve to an NfcLink or null.
 * @description Finds an NfcLink by its mongoId.
 */
function findById(id) {
    const TAG = `[Nfc Service # findById]:`;

    return logger.logQuery(TAG, "nfcLink", id, NfcLink.findById(id));
}

/**
 * @function assignToAccount
 * @param {ObjectId} id The id of the NfcLink
 * @param {ObjectId} accountId The id of the account claiming the tag
 * @return {DocumentQuery} The document query will resolve to the updated NfcLink, or null if the tag
 * does not exist or is claimed by another account. Rejects with a duplicate key error if the account
 * already has a different tag.
 * @description Assigns a tag to an account. The availability check is part of the update query so that
 * simultaneous requests cannot both claim the same tag.
 */
function assignToAccount(id, accountId) {
    const TAG = `[Nfc Service # assignToAccount]:`;
    const query = {
        _id: id,
        accountId: { $in: [null, accountId] },
    };

    return logger.logUpdate(
        TAG,
        "nfcLink",
        NfcLink.findOneAndUpdate(query, { accountId: accountId }, { new: true }),
    );
}

module.exports = {
    findById: findById,
    assignToAccount: assignToAccount,
};
