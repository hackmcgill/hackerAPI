"use strict";
const mongoose = require("mongoose");

const NfcLinkSchema = new mongoose.Schema(
    {
        // Reference to the Account that claimed this tag (null while unclaimed)
        accountId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account",
            default: null,
        },
    },
    {
        timestamps: true,
    },
);

// Ensure that each account can only claim one NFC tag. The index is partial because a plain
// unique index treats null as a value, which would only allow a single unclaimed tag to exist.
NfcLinkSchema.index(
    { accountId: 1 },
    {
        unique: true,
        partialFilterExpression: { accountId: { $type: "objectId" } },
    },
);

NfcLinkSchema.methods.toJSON = function (options) {
    const nfcLink = this.toObject(options);
    delete nfcLink.__v;
    nfcLink.id = nfcLink._id;
    delete nfcLink._id;
    return nfcLink;
};

module.exports = mongoose.model("NfcLink", NfcLinkSchema);
