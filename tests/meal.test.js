"use strict";
const chai = require("chai");
const chaiHttp = require("chai-http");
chai.use(chaiHttp);
const mongoose = require("mongoose");
const server = require("../app");
const Meal = require("../models/meal.model");
const SettingsService = require("../services/settings.service");
chai.should();

const util = {
    account: require("./util/account.test.util"),
    auth: require("./util/auth.test.util"),
    nfcLink: require("./util/nfclink.test.util"),
    role: require("./util/role.test.util"),
    roleBinding: require("./util/roleBinding.test.util"),
};
const Constants = {
    General: require("../constants/general.constant"),
    Success: require("../constants/success.constant"),
    Error: require("../constants/error.constant"),
};

const Admin = util.account.staffAccounts.stored[0];
const Volunteer = util.account.volunteerAccounts.stored[0];
const Hacker = util.account.hackerAccounts.stored.noTeam[0];
const { unclaimed1, claimed } = util.nfcLink;
const [meal, otherMeal] = Constants.General.MEALS;

describe("POST track meal", function () {
    let agent;

    beforeEach(async function () {
        this.timeout(60000);
        await util.account.storeOneOfEach();
        await util.role.storeAll();
        await util.roleBinding.storeAll();
        await util.nfcLink.storeAll();
        // the test for duplicates depends on the unique index
        await Meal.syncIndexes();
        await SettingsService.updateSettings({ currentMeal: meal });
        agent = chai.request.agent(server.app);
    });

    afterEach(async function () {
        agent.close();
        await Meal.deleteMany({});
    });

    function login(account) {
        return new Promise((resolve, reject) => {
            util.auth.login(agent, account, (err) =>
                err ? reject(err) : resolve(),
            );
        });
    }

    function track(tagId) {
        return agent.post(`/api/nfc/meal/${tagId}`);
    }

    function setCurrentMeal(currentMeal) {
        return agent
            .patch("/api/settings")
            .type("application/json")
            .send({ currentMeal });
    }

    async function expectResponse(res, status, message, mealCount) {
        res.should.have.status(status);
        res.body.message.should.equal(message);
        (await Meal.countDocuments({})).should.equal(mealCount);
    }

    it("should SUCCEED once per meal", async function () {
        const { MEAL_TRACK } = Constants.Success;
        const { MEAL_409_MESSAGE } = Constants.Error;
        await login(Volunteer);

        const res = await track(claimed._id);
        await expectResponse(res, 200, MEAL_TRACK, 1);
        res.body.data.meal.should.equal(meal);
        const stored = await Meal.findOne({});
        String(stored.accountId).should.equal(String(claimed.accountId));
        stored.meal.should.equal(meal);

        const repeated = await track(claimed._id);
        await expectResponse(repeated, 409, MEAL_409_MESSAGE, 1);

        await SettingsService.updateSettings({ currentMeal: otherMeal });
        const other = await track(claimed._id);
        await expectResponse(other, 200, MEAL_TRACK, 2);
    });

    it("should only track one of two simultaneous requests", async function () {
        await login(Volunteer);
        const responses = await Promise.all([
            track(claimed._id),
            track(claimed._id),
        ]);
        responses
            .map((res) => res.status)
            .sort()
            .should.deep.equal([200, 409]);
    });

    it("should FAIL when the tag is not assigned", async function () {
        await login(Volunteer);
        const res = await track(unclaimed1._id);
        await expectResponse(
            res,
            409,
            Constants.Error.NFC_UNASSIGNED_409_MESSAGE,
            0,
        );
    });

    it("should FAIL when the tag does not exist", async function () {
        await login(Volunteer);
        const res = await track(new mongoose.Types.ObjectId());
        await expectResponse(res, 404, Constants.Error.NFC_404_MESSAGE, 0);
    });

    it("should follow the meal set by Staff, and FAIL once it is cleared", async function () {
        await login(Admin);
        (await setCurrentMeal(otherMeal)).should.have.status(200);
        const res = await track(claimed._id);
        await expectResponse(res, 200, Constants.Success.MEAL_TRACK, 1);
        res.body.data.meal.should.equal(otherMeal);

        (await setCurrentMeal("")).should.have.status(200);
        const { MEAL_CLOSED_409_MESSAGE } = Constants.Error;
        const closed = await track(claimed._id);
        await expectResponse(closed, 409, MEAL_CLOSED_409_MESSAGE, 1);
    });

    it("should not let the current meal be unknown, or set by a volunteer", async function () {
        await login(Admin);
        (await setCurrentMeal("Midnight Feast")).should.have.status(422);
        await login(Volunteer);
        (await setCurrentMeal(otherMeal)).should.have.status(403);
        (await SettingsService.getSettings()).currentMeal.should.equal(meal);
    });

    it("should FAIL for a hacker", async function () {
        await login(Hacker);
        const res = await track(claimed._id);
        await expectResponse(res, 403, Constants.Error.AUTH_403_MESSAGE, 0);
    });
});
