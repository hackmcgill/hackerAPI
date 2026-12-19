import type { Identity, IdentityProvider } from "../types";

export class StaticIdentityProvider implements IdentityProvider {
    private tokens = new Map<string, Identity>();

    register(token: string, identity: Identity): void {
        this.tokens.set(token, identity);
    }

    clear(): void {
        this.tokens.clear();
    }

    async verify(token: string): Promise<Identity | null> {
        return this.tokens.get(token) ?? null;
    }
}
