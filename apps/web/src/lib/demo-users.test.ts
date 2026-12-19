import { describe, expect, it } from "vitest";
import { resolveDemoUser } from "./demo-users";

describe("resolveDemoUser", () => {
    it("returns staff demo user for admin email", () => {
        const user = resolveDemoUser("admin@hack.local");

        expect(user.accountType).toBe("Staff");
        expect(user.email).toBe("admin@hack.local");
        expect(user.displayName).toBe("Ops Admin");
    });

    it("normalizes email input", () => {
        const user = resolveDemoUser("  Admin@Hack.Local  ");

        expect(user.email).toBe("admin@hack.local");
    });

    it("falls back to hacker for unknown emails", () => {
        const user = resolveDemoUser("new@hack.local");

        expect(user.accountType).toBe("Hacker");
        expect(user.id).toBe("local-new@hack.local");
    });
});
