type LogPayload = {
    event: string;
    ok?: boolean;
    message?: string;
    component?: string;
    [key: string]: unknown;
};

function write(level: "log" | "warn", payload: LogPayload) {
    const line = JSON.stringify({
        component: "convex",
        ...payload,
    });

    if (level === "warn") {
        console.warn(line);
        return;
    }

    console.log(line);
}

export function logApiResponse(ok: boolean, message: string) {
    write(ok ? "log" : "warn", {
        event: "api_response",
        ok,
        message,
    });
}
