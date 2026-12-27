// Loads reCAPTCHA v3 once and gets a token for an action.
declare global {
    interface Window {
        grecaptcha?: {
            ready(cb: () => void): void;
            execute(siteKey: string, opts: { action: string }): Promise<string>;
        };
    }
}

let loading: Promise<void> | null = null;

function load(siteKey: string): Promise<void> {
    if (!loading) {
        loading = new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => {
                loading = null;
                reject(new Error("reCAPTCHA failed to load"));
            };
            document.head.appendChild(script);
        });
    }
    return loading;
}

export async function getRecaptchaToken(siteKey: string, action = "chat"): Promise<string> {
    await load(siteKey);
    return new Promise((resolve, reject) => {
        window.grecaptcha!.ready(() => {
            window.grecaptcha!.execute(siteKey, { action }).then(resolve, reject);
        });
    });
}
