"use strict";
const chai = require("chai");
const chaiHttp = require("chai-http");
chai.use(chaiHttp);
const mongoose = require("mongoose");
const server = require("../app");
const NfcLink = require("../models/nfclink.model");
const AccountConfirmation = require("../services/accountConfirmation.service");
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
const OtherHacker = util.account.hackerAccounts.stored.noTeam[1];
const { unclaimed1, unclaimed2, claimed } = util.nfcLink;

describe("PATCH assign NFC tag", function () {
    let agent;

    beforeEach(async function () {
        this.timeout(60000);
        await util.account.storeOneOfEach();
        await util.role.storeAll();
        await util.roleBinding.storeAll();
        await util.nfcLink.storeAll();
        agent = chai.request.agent(server.app);
    });

    afterEach(function () {
        agent.close();
    });

    function login(account) {
        return new Promise((resolve, reject) => {
            util.auth.login(agent, account, (err) =>
                err ? reject(err) : resolve(),
            );
        });
    }

    function assign(tagId, body) {
        return agent
            .patch(`/api/nfc/assign/${tagId}`)
            .type("application/json")
            .send(body);
    }

    async function expectOwner(tag, accountId) {
        const stored = await NfcLink.findById(tag._id);
        String(stored.accountId).should.equal(String(accountId));
    }

    function expectResponse(res, status, message) {
        res.should.have.status(status);
        res.should.be.json;
        res.body.message.should.equal(message);
    }

    for (const [name, account] of [
        ["an admin", Admin],
        ["a volunteer", Volunteer],
    ]) {
        it(`should SUCCEED for ${name}`, async function () {
            await login(account);
            const res = await assign(unclaimed1._id, {
                accountId: Hacker._id,
            });
            expectResponse(res, 200, Constants.Success.NFC_ASSIGN);
            res.body.data.id.should.equal(String(unclaimed1._id));
            res.body.data.accountId.should.equal(String(Hacker._id));
            await expectOwner(unclaimed1, Hacker._id);
        });
    }

    it("should SUCCEED when the same assignment is repeated", async function () {
        await login(Volunteer);
        const res = await assign(claimed._id, {
            accountId: claimed.accountId,
        });
        expectResponse(res, 200, Constants.Success.NFC_ASSIGN);
        await expectOwner(claimed, claimed.accountId);
    });

    it("should FAIL when not logged in", async function () {
        const res = await assign(unclaimed1._id, { accountId: Hacker._id });
        expectResponse(res, 401, Constants.Error.AUTH_401_MESSAGE);
        await expectOwner(unclaimed1, null);
    });

    it("should FAIL for a hacker", async function () {
        await login(Hacker);
        const res = await assign(unclaimed1._id, { accountId: Hacker._id });
        expectResponse(res, 403, Constants.Error.AUTH_403_MESSAGE);
        await expectOwner(unclaimed1, null);
    });

    it("should FAIL when the tag does not exist", async function () {
        await login(Volunteer);
        const res = await assign(new mongoose.Types.ObjectId(), {
            accountId: Hacker._id,
        });
        expectResponse(res, 404, Constants.Error.NFC_404_MESSAGE);
    });

    it("should FAIL when the account does not exist", async function () {
        await login(Volunteer);
        const res = await assign(unclaimed1._id, {
            accountId: new mongoose.Types.ObjectId(),
        });
        expectResponse(res, 404, Constants.Error.ACCOUNT_404_MESSAGE);
        await expectOwner(unclaimed1, null);
    });

    it("should FAIL when the tag belongs to another account", async function () {
        await login(Volunteer);
        const res = await assign(claimed._id, { accountId: Hacker._id });
        expectResponse(res, 409, Constants.Error.NFC_CLAIMED_409_MESSAGE);
        await expectOwner(claimed, claimed.accountId);
    });

    it("should FAIL when the account already has another tag", async function () {
        await login(Volunteer);
        const res = await assign(unclaimed1._id, {
            accountId: claimed.accountId,
        });
        expectResponse(res, 409, Constants.Error.NFC_ACCOUNT_409_MESSAGE);
        await expectOwner(unclaimed1, null);
        await expectOwner(claimed, claimed.accountId);
    });

    it("should only let one of two simultaneous requests claim a tag", async function () {
        await login(Volunteer);
        const responses = await Promise.all([
            assign(unclaimed2._id, { accountId: Hacker._id }),
            assign(unclaimed2._id, { accountId: OtherHacker._id }),
        ]);
        responses
            .map((res) => res.status)
            .sort()
            .should.deep.equal([200, 409]);
    });

    for (const [name, tagId, body] of [
        ["the tag id is malformed", "abc", { accountId: Hacker._id }],
        ["the accountId is malformed", unclaimed1._id, { accountId: "abc" }],
        ["the accountId is missing", unclaimed1._id, {}],
    ]) {
        it(`should FAIL when ${name}`, async function () {
            await login(Volunteer);
            const res = await assign(tagId, body);
            expectResponse(res, 422, Constants.Error.VALIDATION_422_MESSAGE);
        });
    }
});

describe("GET NFC tag by id", function () {
    let agent;

    beforeEach(async function () {
        this.timeout(60000);
        await util.account.storeOneOfEach();
        await util.role.storeAll();
        await util.roleBinding.storeAll();
        await util.nfcLink.storeAll();
        agent = chai.request.agent(server.app);
    });

    afterEach(function () {
        agent.close();
    });

    function login(account) {
        return new Promise((resolve, reject) => {
            util.auth.login(agent, account, (err) =>
                err ? reject(err) : resolve(),
            );
        });
    }

    for (const [name, account, tag] of [
        ["an admin and a claimed tag", Admin, claimed],
        ["a volunteer and an unclaimed tag", Volunteer, unclaimed1],
    ]) {
        it(`should SUCCEED for ${name}`, async function () {
            await login(account);
            const res = await agent.get(`/api/nfc/${tag._id}`);
            res.should.have.status(200);
            res.body.message.should.equal(Constants.Success.NFC_READ);
            res.body.data.id.should.equal(String(tag._id));
            String(res.body.data.accountId).should.equal(String(tag.accountId));
        });
    }

    for (const [name, account, id, status, message] of [
        ["not logged in", null, claimed._id, 401, "AUTH_401_MESSAGE"],
        ["logged in as a hacker", Hacker, claimed._id, 403, "AUTH_403_MESSAGE"],
        [
            "the tag does not exist",
            Volunteer,
            new mongoose.Types.ObjectId(),
            404,
            "NFC_404_MESSAGE",
        ],
        [
            "the id is malformed",
            Volunteer,
            "abc",
            422,
            "VALIDATION_422_MESSAGE",
        ],
    ]) {
        it(`should FAIL when ${name}`, async function () {
            if (account) await login(account);
            const res = await agent.get(`/api/nfc/${id}`);
            res.should.have.status(status);
            res.body.message.should.equal(Constants.Error[message]);
        });
    }
});

describe("NFC access for a newly invited account", function () {
    let agent;

    beforeEach(async function () {
        this.timeout(60000);
        await util.role.storeAll();
        await util.nfcLink.storeAll();
        agent = chai.request.agent(server.app);
    });

    afterEach(function () {
        agent.close();
    });

    for (const [accountType, status] of [
        [Constants.General.VOLUNTEER, 200],
        [Constants.General.HACKER, 403],
    ]) {
        it(`should respond ${status} to a new ${accountType}, without any step after signup`, async function () {
            const newAccount = util.account.unlinkedAccounts.new[0];
            const invite = await AccountConfirmation.create(
                accountType,
                newAccount.email,
                Constants.General.CONFIRMATION_TYPE_INVITE,
            );
            const signup = await agent
                .post("/api/account")
                .set("token", AccountConfirmation.generateToken(invite.id))
                .type("application/json")
                .send(newAccount);
            signup.should.have.status(200);
            signup.body.data.accountType.should.equal(accountType);

            await new Promise((resolve, reject) => {
                util.auth.login(agent, newAccount, (err) =>
                    err ? reject(err) : resolve(),
                );
            });
            const res = await agent.get(`/api/nfc/${unclaimed1._id}`);
            res.should.have.status(status);
        });
    }
});
