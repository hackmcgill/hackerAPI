"use strict";
const mongoose = require("mongoose");
const NfcLink = require("../../models/nfclink.model");
const Util = {
    Account: require("./account.test.util"),
};
const logger = require("../../services/logger.service");

const unclaimed1 = { _id: new mongoose.Types.ObjectId(), accountId: null };
const unclaimed2 = { _id: new mongoose.Types.ObjectId(), accountId: null };
const claimed = {
    _id: new mongoose.Types.ObjectId(),
    accountId: Util.Account.hackerAccounts.stored.team[0]._id,
};

async function storeAll() {
    // dropping the collection also drops its indexes, so rebuild them to enforce one tag per account
    await NfcLink.syncIndexes();
    await NfcLink.insertMany([unclaimed1, unclaimed2, claimed]);
}

async function dropAll() {
    try {
        await NfcLink.collection.drop();
    } catch (e) {
        if (e.code === 26) {
            logger.info("namespace %s not found", NfcLink.collection.name);
        } else {
            throw e;
        }
    }
}

module.exports = {
    unclaimed1: unclaimed1,
    unclaimed2: unclaimed2,
    claimed: claimed,
    storeAll: storeAll,
    dropAll: dropAll,
};
