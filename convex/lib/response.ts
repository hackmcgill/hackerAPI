import { logApiResponse } from "./logging";

export type ApiResponse<T> = {
    ok: boolean;
    message: string;
    data?: T;
};

export function ok<T>(message: string, data?: T): ApiResponse<T> {
    logApiResponse(true, message);
    return {
        ok: true,
        message,
        data,
    };
}

export function fail<T>(message: string, data?: T): ApiResponse<T> {
    logApiResponse(false, message);
    return {
        ok: false,
        message,
        data,
    };
}
