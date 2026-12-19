import type { EmailMessage, EmailProvider, EmailSendResult } from "../types";

export class LocalEmailProvider implements EmailProvider {
    private sent: EmailMessage[] = [];

    async send(message: EmailMessage): Promise<EmailSendResult[]> {
        this.sent.push({ ...message });
        return [{ statusCode: 202 }];
    }

    async sendMultiple(message: EmailMessage): Promise<EmailSendResult[]> {
        const recipients = Array.isArray(message.to)
            ? message.to
            : [message.to];
        const results: EmailSendResult[] = [];

        for (const recipient of recipients) {
            this.sent.push({ ...message, to: recipient });
            results.push({ statusCode: 202 });
        }

        return results;
    }

    getSent(): EmailMessage[] {
        return [...this.sent];
    }

    clear(): void {
        this.sent = [];
    }
}
