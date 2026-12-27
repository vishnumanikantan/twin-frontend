import { getRecaptchaToken } from "./recaptcha";

export type Msg = { role: "user" | "assistant"; content: string };

const TOKEN_KEY = "ts-twin-token";
let token: string | null = sessionStorage.getItem(TOKEN_KEY);

async function startSession(apiUrl: string, siteKey: string) {
    const recaptcha_token = await getRecaptchaToken(siteKey, "chat");
    const res = await fetch(`${apiUrl}/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // send the old token so the backend keeps the same conversation
        body: JSON.stringify({ recaptcha_token, previous_token: token }),
    });
    if (!res.ok) throw new Error(`Session failed: ${res.status}`);
    const data = await res.json();
    token = data.token as string;
    sessionStorage.setItem(TOKEN_KEY, token);
}

function postChat(apiUrl: string, message: string, history: Msg[]) {
    return fetch(`${apiUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message, history }),
    });
}

export async function sendChat(apiUrl: string, siteKey: string, message: string, history: Msg[]) {
    if (!token) await startSession(apiUrl, siteKey);
    let res = await postChat(apiUrl, message, history);

    // expired, used up its 20 questions, or bad: run reCAPTCHA again (invisible) and retry once
    if (res.status === 401) {
        await startSession(apiUrl, siteKey);
        res = await postChat(apiUrl, message, history);
    }
    if (!res.ok) throw new Error(`Chat failed: ${res.status}`);
    const data = await res.json();
    return data.reply as string;
}
