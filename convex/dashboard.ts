import { query } from "./_generated/server";
import { ok } from "./lib/response";

export const metrics = query({
    args: {},
    handler: async (ctx) => {
        const [accounts, hackers, teams, sponsors] = await Promise.all([
            ctx.db.query("accounts").collect(),
            ctx.db.query("hackers").collect(),
            ctx.db.query("teams").collect(),
            ctx.db.query("sponsors").collect(),
        ]);

        return ok("Dashboard metrics loaded.", {
            metrics: [
                { label: "Accounts", value: accounts.length },
                { label: "Hackers", value: hackers.length },
                { label: "Teams", value: teams.length },
                { label: "Sponsors", value: sponsors.length },
            ],
        });
    },
});
