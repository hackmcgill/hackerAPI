# How to get started

## What you will need before you can use this

* A google cloud provider account:
  * Google storage bucket.
* Sendgrid account and the sendgrid_api_key

## Setting up this repo

1. Clone the repository: `git clone https://github.com/hackmcgill/hackerAPI.git`
2. Make sure you have the following tools (or use the devcontainer instead):
    1. `git`: <https://git-scm.com/downloads>
     2. `mongodb`: <https://docs.mongodb.com/manual/installation/>
        1. Make sure you also have the `/data/db` directory.
        2. To test the installation, run `mongod`.
    3. `node`: <https://nodejs.org/en/download/>
    4. `npm`: <https://www.npmjs.com/get-npm>.
    5. `Postman`: <https://www.getpostman.com/downloads/>. We use this for testing the API locally.
3. Make sure you have the following (only if you are going to be publishing this as a kubernetes cluster on google cloud):
    1. `kubectl`: <https://kubernetes.io/docs/tasks/tools/install-kubectl/>
    2. `gcloud`: <https://cloud.google.com/sdk/install>
4. Create a `.env` file in the root directory, and populate the fields as per `.env.example`.
5. run `bun install`

### Devcontainer setup (recommended)

Open the repository in a devcontainer to start MongoDB automatically and avoid
manual local installs. The devcontainer sets `DB_ADDRESS_DEV` and `DB_ADDRESS_TEST`
to the bundled Mongo service.

## Setting up the database

1. Determine which environment the database you want to seed belongs to (`deployment`, `development`, or `test`).
2. Navigate to `package.json`, and confirm that at the `seed` script, `NODE_ENV` is set to the proper environment.
3. Run `npm run seed`.

## Testing the API

In order to test that you have set up the API properly, run `npm run test`.

### Running tests without live API keys

The test script enables mocks for SendGrid and GCS via environment flags:

- `MOCK_SENDGRID=true`
- `MOCK_GCS=true`

This avoids the need for live API keys, but you still need a MongoDB instance and the test DB env vars.

The default test script also sets placeholder JWT/COOKIE secrets and a local test DB address
(`127.0.0.1:27017/hackerAPI_test`). Override these in your `.env` if needed.
