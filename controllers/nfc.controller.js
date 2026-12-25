"use strict";
const Constants = {
    Success: require("../constants/success.constant"),
};

/**
 * @function showNfcLink
 * @param {{body: {nfcLink: Object}}} req
 * @param {*} res
 * @return {JSON} Success status and NfcLink object
 * @description Returns the JSON of the NfcLink object located in req.body.nfcLink
 */
function showNfcLink(req, res) {
    return res.status(200).json({
        message: Constants.Success.NFC_READ,
        data: req.body.nfcLink.toJSON(),
    });
}

/**
 * @function assignedNfcLink
 * @param {{body: {nfcLink: Object}}} req
 * @param {*} res
 * @return {JSON} Success status and NfcLink object
 * @description Returns the JSON of the NfcLink object located in req.body.nfcLink
 */
function assignedNfcLink(req, res) {
    return res.status(200).json({
        message: Constants.Success.NFC_ASSIGN,
        data: req.body.nfcLink.toJSON(),
    });
}

/**
 * @function showNfcLinks
 * @param {{body: {nfcLinks: Object[]}}} req
 * @param {*} res
 * @return {JSON} Success status and array of tags
 * @description Returns the tags located in req.body.nfcLinks
 */
function showNfcLinks(req, res) {
    return res.status(200).json({
        message: Constants.Success.NFC_READ,
        data: req.body.nfcLinks,
    });
}

/**
 * @function unassignedNfcLink
 * @param {{body: {nfcLink: Object}}} req
 * @param {*} res
 * @return {JSON} Success status and NfcLink object
 * @description Returns the JSON of the NfcLink object located in req.body.nfcLink
 */
function unassignedNfcLink(req, res) {
    return res.status(200).json({
        message: Constants.Success.NFC_UNASSIGN,
        data: req.body.nfcLink.toJSON(),
    });
}

module.exports = {
    showNfcLink: showNfcLink,
    showNfcLinks: showNfcLinks,
    assignedNfcLink: assignedNfcLink,
    unassignedNfcLink: unassignedNfcLink,
};
