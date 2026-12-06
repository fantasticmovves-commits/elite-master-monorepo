import api from "@/api";

// The admin access cookie is short-lived; a long chat must survive it expiring.
export async function agentApi(method, path, data) {
    const run = () => api.request({ method, url: `/admin/agent${path}`, data });
    try {
        return (await run()).data;
    } catch (err) {
        if (err?.response?.status !== 401) throw err;
        await api.post("/auth/refresh");
        return (await run()).data;
    }
}

// A chat turn runs on the server in the background; we poll for its events.
// Long answers therefore survive connection time limits.
export async function runChat(body, onEvent) {
    const { run_id } = await agentApi("post", "/chat/start", body);
    let next = 0;
    for (;;) {
        const res = await agentApi("get", `/runs/${run_id}?after=${next}`);
        res.events.forEach(onEvent);
        next = res.next;
        if (res.done) return;
        await new Promise((resolve) => setTimeout(resolve, 700));
    }
}

export function fmtDateTime(iso) {
    if (!iso) return "—";
    return new Date(iso).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
