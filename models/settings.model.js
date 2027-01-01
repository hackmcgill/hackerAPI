"use strict";
const mongoose = require("mongoose");
const Constants = require("../constants/general.constant");
//describes the data type
const settings = new mongoose.Schema({
    openTime: {
        type: Date,
        default: Date.now() + 2628000000 // One month from now.
    },
    closeTime: {
        type: Date,
        default: Date.now() + 31540000000 + 2628000000 // One year and 1 month from now.
    },
    confirmTime: {
        type: Date,
        default: Date.now() + 31540000000 + 2628000000 + 2628000000 // 1 year and 2 months from now.
    },
    isRemote: {
        type: Boolean,
        default: false
    },
    checkinOpen: {
        type: Boolean,
        default: false
    },
    registrationOpen: {
        type: Boolean,
        default: false
    },
    currentMeal: {
        type: String,
        enum: ["", ...Constants.MEALS],
        default: ""
    }
});

settings.methods.toJSON = function(options) {
    const ss = this.toObject(options);
    delete ss.__v;
    ss.id = ss._id;
    delete ss._id;
    return ss;
};
//export the model
module.exports = mongoose.model("Settings", settings);
