"use strict";
const Account = require("../models/account.model");
const Meal = require("../models/meal.model");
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
 * @function findAllWithEmail
 * @return {Aggregate} The aggregate will resolve to {id: ObjectId, accountId: ObjectId | null, email: string | null}[].
 * @description Finds every tag along with the email of the account it is assigned to. If a tag's account
 * no longer exists, accountId is set but email is null.
 */
function findAllWithEmail() {
    const TAG = `[Nfc Service # findAllWithEmail]:`;

    return logger.logQuery(
        TAG,
        "nfcLink",
        {},
        NfcLink.aggregate([
            { $sort: { createdAt: 1, _id: 1 } },
            {
                $lookup: {
                    from: Account.collection.name,
                    localField: "accountId",
                    foreignField: "_id",
                    as: "account",
                },
            },
            {
                $project: {
                    _id: 0,
                    id: "$_id",
                    accountId: { $ifNull: ["$accountId", null] },
                    email: {
                        $ifNull: [
                            { $arrayElemAt: ["$account.email", 0] },
                            null,
                        ],
                    },
                },
            },
        ]),
    );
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
        NfcLink.findOneAndUpdate(
            query,
            { accountId: accountId },
            { new: true },
        ),
    );
}

/**
 * @function unassign
 * @param {ObjectId} id The id of the NfcLink
 * @return {DocumentQuery} The document query will resolve to the updated NfcLink, or null if the tag
 * does not exist.
 * @description Removes a tag from the account it is assigned to, if any.
 */
function unassign(id) {
    const TAG = `[Nfc Service # unassign]:`;

    return logger.logUpdate(
        TAG,
        "nfcLink",
        NfcLink.findByIdAndUpdate(id, { accountId: null }, { new: true }),
    );
}

/**
 * @function trackMeal
 * @param {ObjectId} accountId The id of the account receiving the meal
 * @param {string} meal One of the MEALS constant
 * @return {Promise<Meal>} The promise will resolve to the created Meal. Rejects with a duplicate key error
 * if the account has already received the meal.
 * @description Records that an account has received a meal.
 */
function trackMeal(accountId, meal) {
    return new Meal({ accountId: accountId, meal: meal }).save();
}

module.exports = {
    findById: findById,
    findAllWithEmail: findAllWithEmail,
    assignToAccount: assignToAccount,
    unassign: unassign,
    trackMeal: trackMeal,
};
