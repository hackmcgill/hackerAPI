export function createTraceId() {
    return crypto.randomUUID();
}

type LogPayload = {
    event: string;
    traceId: string;
    component?: string;
    [key: string]: unknown;
};

export function logServerEvent({ event, traceId, ...rest }: LogPayload) {
    const line = JSON.stringify({
        component: "web",
        event,
        traceId,
        ...rest,
    });

    console.log(line);
}
