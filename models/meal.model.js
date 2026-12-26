"use strict";
const mongoose = require("mongoose");
const Constants = require("../constants/general.constant");

// Each document means that the account has received the meal
const MealSchema = new mongoose.Schema(
    {
        accountId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account",
            required: true,
        },
        meal: {
            type: String,
            enum: Constants.MEALS,
            required: true,
        },
    },
    {
        timestamps: true,
    },
);

// Ensure that each account can only receive each meal once, even if scanned simultaneously.
MealSchema.index({ accountId: 1, meal: 1 }, { unique: true });

module.exports = mongoose.model("Meal", MealSchema);
