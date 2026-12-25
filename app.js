"use strict";
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const cookieSession = require("cookie-session");
const cors = require("cors");
const Services = {
    log: require("./services/logger.service"),
    db: require("./services/database.service"),
    auth: require("./services/auth.service"),
    env: require("./services/env.service"),
};

const envLoadResult = Services.env.load(path.join(__dirname, "./.env"));
if (envLoadResult.error) {
    Services.log.warn(envLoadResult.error);
}

const passport = require("passport");
passport.use("emailAndPass", Services.auth.emailAndPassStrategy);

/* Routes here */
const indexRouter = require("./routes/index");
const accountRouter = require("./routes/api/account");
const authRouter = require("./routes/api/auth");
const hackerRouter = require("./routes/api/hacker");
const teamRouter = require("./routes/api/team");
const travelRouter = require("./routes/api/travel");
const sponsorRouter = require("./routes/api/sponsor");
const searchRouter = require("./routes/api/search");
const settingsRouter = require("./routes/api/settings");
const volunteerRouter = require("./routes/api/volunteer");
const roleRouter = require("./routes/api/role");
const checkinRouter = require("./routes/api/checkin");
const emailsRouter = require("./routes/api/emails");
const nfcRouter = require("./routes/api/nfc");

const app = express();
Services.db.connect();

let corsOptions = {};

if (!Services.env.isProduction()) {
    corsOptions = {
        origin: [`http://${process.env.FRONTEND_ADDRESS_DEV}`],
        credentials: true,
    };
} else {
    corsOptions = {
        origin: (origin, callback) => {
            const allowedOrigins = [
                `https://${process.env.FRONTEND_ADDRESS_DEPLOY}`,
                `https://${process.env.FRONTEND_ADDRESS_BETA}`,
                `https://docs.mchacks.ca`,
            ];

            const regex = /^https:\/\/dashboard-[\w-]+\.vercel\.app$/;

            if (
                allowedOrigins.includes(origin) || // Explicitly allowed origins
                regex.test(origin) // Matches dashboard subdomains
            ) {
                callback(null, true);
            } else {
                callback(new Error("Not allowed by CORS"));
            }
        },
        credentials: true,
    };
}

app.use(cors(corsOptions));
app.use(Services.log.requestLogger);
app.use(Services.log.errorLogger);
app.use(express.json());
app.use(
    express.urlencoded({
        extended: false,
    }),
);
app.use(cookieParser());
//Cookie-based session tracking
app.use(
    cookieSession({
        name: "session",
        keys: [process.env.COOKIE_SECRET],
        // Cookie Options
        maxAge: 48 * 60 * 60 * 1000, //Logged in for 48 hours
        sameSite: process.env.COOKIE_SAME_SITE,
        secureProxy: !Services.env.isTest(),
    }),
);
app.use(passport.initialize());
app.use(passport.session()); //persistent login session

app.use(express.static(path.join(__dirname, "public")));

var apiRouter = express.Router();

accountRouter.activate(apiRouter);
Services.log.info("Account router activated");
authRouter.activate(apiRouter);
Services.log.info("Auth router activated");
hackerRouter.activate(apiRouter);
Services.log.info("Hacker router activated");
teamRouter.activate(apiRouter);
Services.log.info("Team router activated");
travelRouter.activate(apiRouter);
Services.log.info("Travel router activated");
sponsorRouter.activate(apiRouter);
Services.log.info("Sponsor router activated");
volunteerRouter.activate(apiRouter);
Services.log.info("Volunteer router activated");
searchRouter.activate(apiRouter);
Services.log.info("Search router activated");
settingsRouter.activate(apiRouter);
Services.log.info("Settings router activated");
roleRouter.activate(apiRouter);
Services.log.info("Role router activated");
checkinRouter.activate(apiRouter);
Services.log.info("Checkin router activated");
emailsRouter.activate(apiRouter);
Services.log.info("Emails router activated");
checkinRouter.activate(apiRouter);
Services.log.info("Checkin router activated");
nfcRouter.activate(apiRouter);
Services.log.info("NFC router activated");

app.use("/", indexRouter);
app.use("/api", apiRouter);

//Custom error handler
app.use((err, req, res, next) => {
    // log the error...
    const status = err.status ? err.status : 500;
    const message = err.message ? err.message : "Internal Server Error";
    //Only show bad error when we're not in deployment
    let errorContents;
    if (status === 500 && Services.env.isProduction()) {
        errorContents = {};
    } else if (err.error) {
        errorContents = err.error;
    } else if (err.data) {
        errorContents = err.data;
    } else {
        errorContents = err;
    }
    res.status(status).json({
        message: message,
        data: errorContents,
    });
});

module.exports = {
    app: app,
};
