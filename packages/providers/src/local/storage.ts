import type { StorageFile, StorageProvider, StorageUpload } from "../types";

export class LocalStorageProvider implements StorageProvider {
    private files = new Map<string, StorageFile>();

    async upload(file: StorageUpload): Promise<string> {
        this.files.set(file.path, {
            path: file.path,
            data: file.data,
            contentType: file.contentType,
        });
        return this.getPublicUrl(file.path);
    }

    async download(path: string): Promise<StorageFile | null> {
        const stored = this.files.get(path);
        return stored ? { ...stored } : null;
    }

    async remove(path: string): Promise<void> {
        this.files.delete(path);
    }

    async exists(path: string): Promise<boolean> {
        return this.files.has(path);
    }

    getPublicUrl(path: string): string {
        return `local://storage/${path}`;
    }
}
