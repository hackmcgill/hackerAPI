const path = require("path");
const env = require("../services/env.service");
env.load(path.join(__dirname, "../.env"));

const db = require("../services/database.service");
const NfcLink = require("../models/nfclink.model");

// connect to db
db.connect(() => {
    onConnected()
        .catch((reason) => {
            console.error(reason);
            process.exit(1);
        })
        .then(() => {
            process.exit(0);
        });
});

/**
 * Seeds the database with NFC links.
 */
async function onConnected() {
    const numLinks = await NfcLink.countDocuments();
    if (numLinks > 0) {
        console.log(
            `There are already ${numLinks} NFC links in the database. Skipping seeding.`,
        );
        return;
    }

    // Get the number of records to seed from command line arguments (if provided)
    const [recordsArg] = process.argv.slice(2);
    const numRecords = recordsArg === undefined ? 500 : Number(recordsArg);
    if (!Number.isInteger(numRecords) || numRecords < 0) {
        throw new Error("Record count must be a non-negative integer.");
    }

    // Seed the database with the specified number of records
    const records = Array.from({ length: numRecords }, () => ({
        accountId: null,
    }));

    await NfcLink.insertMany(records);

    console.log(`Seeded ${numRecords} NFC links into the database.`);
}
