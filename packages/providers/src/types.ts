export type EmailRecipient = string | string[];

export type EmailMessage = {
    to: EmailRecipient;
    from: string;
    subject: string;
    html?: string;
    text?: string;
};

export type EmailSendResult = {
    statusCode: number;
    providerId?: string;
    error?: string;
};

export interface EmailProvider {
    send(message: EmailMessage): Promise<EmailSendResult[]>;
    sendMultiple(message: EmailMessage): Promise<EmailSendResult[]>;
}

export type StorageUpload = {
    path: string;
    data: Uint8Array;
    contentType?: string;
};

export type StorageFile = {
    path: string;
    data: Uint8Array;
    contentType?: string;
};

export interface StorageProvider {
    upload(file: StorageUpload): Promise<string>;
    download(path: string): Promise<StorageFile | null>;
    remove(path: string): Promise<void>;
    exists(path: string): Promise<boolean>;
    getPublicUrl(path: string): string;
}

export type Identity = {
    subject: string;
    email?: string;
};

export interface IdentityProvider {
    verify(token: string): Promise<Identity | null>;
}
