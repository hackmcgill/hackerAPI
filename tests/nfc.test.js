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
    Role: require("../constants/role.constant"),
    Routes: require("../constants/routes.constant"),
};

const Admin = util.account.staffAccounts.stored[0];
const Volunteer = util.account.volunteerAccounts.stored[0];
const Hacker = util.account.hackerAccounts.stored.noTeam[0];
const OtherHacker = util.account.hackerAccounts.stored.noTeam[1];
const { unclaimed1, unclaimed2, claimed } = util.nfcLink;

describe("NFC tag ids", function () {
    it("should not share the parts that regular ObjectIds have in common", function () {
        // bytes 0-3 are a timestamp, 4-8 are fixed per process, and 9-11 are a counter
        const timestamps = new Set();
        const processValues = new Set();
        for (let i = 0; i < 100; i++) {
            const id = String(new NfcLink()._id);
            mongoose.isValidObjectId(id).should.equal(true);
            timestamps.add(id.slice(0, 8));
            processValues.add(id.slice(8, 18));
        }
        timestamps.size.should.be.above(90);
        processValues.size.should.be.above(90);
    });

    it("should keep an id that is given explicitly", function () {
        const id = new mongoose.Types.ObjectId();
        String(new NfcLink({ _id: id })._id).should.equal(String(id));
    });
});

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

    for (const [name, account] of [
        ["a hacker", Hacker],
        ["a staff member", Admin],
    ]) {
        it(`should SUCCEED by email for ${name}'s account, ignoring case`, async function () {
            await login(Admin);
            const res = await assign(unclaimed1._id, {
                email: account.email.toUpperCase(),
            });
            expectResponse(res, 200, Constants.Success.NFC_ASSIGN);
            await expectOwner(unclaimed1, account._id);
        });
    }

    it("should FAIL when no account has the email", async function () {
        await login(Admin);
        const res = await assign(unclaimed1._id, {
            email: "nobody@example.com",
        });
        expectResponse(res, 404, Constants.Error.ACCOUNT_404_MESSAGE);
        await expectOwner(unclaimed1, null);
    });

    for (const [name, tagId, body] of [
        ["the email is malformed", unclaimed1._id, { email: "abc" }],
        [
            "both accountId and email are given",
            unclaimed1._id,
            { accountId: Hacker._id, email: Hacker.email },
        ],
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

describe("Staff management of NFC tags", function () {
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

    const list = () => agent.get("/api/nfc");
    const unassign = (id) => agent.patch(`/api/nfc/unassign/${id}`);

    it("should list every tag with only its id, accountId and email", async function () {
        const missingAccountId = new mongoose.Types.ObjectId();
        const orphaned = await NfcLink.create({ accountId: missingAccountId });
        const owner = util.account.hackerAccounts.stored.team[0];

        await login(Admin);
        const res = await list();
        res.should.have.status(200);
        res.body.message.should.equal(Constants.Success.NFC_READ);
        res.body.data.should.have.deep.members([
            { id: String(unclaimed1._id), accountId: null, email: null },
            { id: String(unclaimed2._id), accountId: null, email: null },
            {
                id: String(claimed._id),
                accountId: String(owner._id),
                email: owner.email.toLowerCase(),
            },
            {
                id: String(orphaned._id),
                accountId: String(missingAccountId),
                email: null,
            },
        ]);
    });

    it("should list tags in the order they were created", async function () {
        await NfcLink.deleteMany({});
        const ids = [];
        for (let i = 0; i < 8; i++) {
            const createdAt = new Date(2027, 0, i + 1);
            const tag = await NfcLink.create({ createdAt });
            ids.push(String(tag._id));
        }
        await login(Admin);
        const res = await list();
        res.body.data.map((tag) => tag.id).should.deep.equal(ids);
    });

    it("should list no tags when there are none", async function () {
        await NfcLink.deleteMany({});
        await login(Admin);
        const res = await list();
        res.should.have.status(200);
        res.body.data.should.deep.equal([]);
    });

    it("should unassign a tag, repeatably, freeing the tag and the account", async function () {
        await login(Admin);
        for (let i = 0; i < 2; i++) {
            const res = await unassign(claimed._id);
            res.should.have.status(200);
            res.body.message.should.equal(Constants.Success.NFC_UNASSIGN);
            chai.expect(res.body.data.accountId).to.equal(null);
        }

        for (const [tag, accountId] of [
            [claimed, Hacker._id],
            [unclaimed1, claimed.accountId],
        ]) {
            const res = await agent
                .patch(`/api/nfc/assign/${tag._id}`)
                .send({ accountId });
            res.should.have.status(200);
        }
    });

    it("should FAIL to unassign a tag that does not exist", async function () {
        await login(Admin);
        const res = await unassign(new mongoose.Types.ObjectId());
        res.should.have.status(404);
        res.body.message.should.equal(Constants.Error.NFC_404_MESSAGE);
    });

    it("should FAIL to unassign a malformed id", async function () {
        await login(Admin);
        const res = await unassign("abc");
        res.should.have.status(422);
    });

    for (const [name, account, status] of [
        ["not logged in", null, 401],
        ["a hacker", Hacker, 403],
        ["a volunteer", Volunteer, 403],
    ]) {
        it(`should respond ${status} when ${name}`, async function () {
            if (account) await login(account);
            (await list()).should.have.status(status);
            (await unassign(claimed._id)).should.have.status(status);
            const stored = await NfcLink.findById(claimed._id);
            String(stored.accountId).should.equal(String(claimed.accountId));
        });
    }

    it("should not be permitted for Hackboard", function () {
        const { getAll, patchAnyUnassignById } = Constants.Routes.nfcRoutes;
        const uris = Constants.Role.allRolesArray
            .find((role) => role.name === Constants.General.HACKBOARD)
            .routes.map((route) => route.uri);
        uris.should.not.include(getAll.uri);
        uris.should.not.include(patchAnyUnassignById.uri);
    });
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
