import { useEffect, useRef, useState } from "react";
import { sendChat, type Msg } from "./api";

const GREETING: Msg = {
    role: "assistant",
    content: "Hi! I'm TS's assistant. Ask me about TS's work, skills or what the team can build for you.",
};

export default function ChatWidget({ apiUrl, siteKey, host }: { apiUrl: string; siteKey: string; host: HTMLElement }) {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<Msg[]>([GREETING]);
    const [input, setInput] = useState("");
    const [busy, setBusy] = useState(false);
    const logRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // keep the newest message in view
    useEffect(() => {
        logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
    }, [messages, busy]);

    // focus the input when the panel opens
    useEffect(() => {
        if (open) inputRef.current?.focus();
    }, [open]);

    // the page can open the chat with a question filled in: see TwinElement.open()
    useEffect(() => {
        const onOpen = (e: Event) => {
            const message = (e as CustomEvent<{ message?: string } | null>).detail?.message;
            if (message) setInput(message.slice(0, 1000)); // slice: maxLength doesn't apply to values set in code
            setOpen(true);
            inputRef.current?.focus(); // already open: the effect above won't run again
        };
        host.addEventListener("ts-twin:open", onOpen);
        return () => host.removeEventListener("ts-twin:open", onOpen);
    }, [host]);

    // Escape closes the panel
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    async function send() {
        const text = input.trim();
        if (!text || busy) return;
        // don't send the greeting to the backend
        const history = messages.filter(m => m !== GREETING).slice(-8);
        setMessages(m => [...m, { role: "user", content: text }]);
        setInput("");
        setBusy(true);
        try {
            const reply = await sendChat(apiUrl, siteKey, text, history);
            setMessages(m => [...m, { role: "assistant", content: reply }]);
        } catch {
            setMessages(m => [...m, { role: "assistant", content: "Sorry, something went wrong. Please try again." }]);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="twin">
            <section className={`panel ${open ? "open" : ""}`} aria-hidden={!open} role="dialog" aria-label="Chat with TS's assistant">
                <header className="header">
                    <div className="avatar" aria-hidden="true">TS</div>
                    <div className="title">
                        <strong>TS's Assistant</strong>
                        <span className="status"><i className="dot" /> AI assistant · usually replies instantly</span>
                    </div>
                    <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close chat">✕</button>
                </header>

                <div className="log" ref={logRef}>
                    {messages.map((m, i) => (
                        <p key={i} className={`msg ${m.role}`}>{m.content}</p>
                    ))}
                    {busy && (
                        <p className="msg assistant typing" aria-label="Assistant is typing">
                            <span /><span /><span />
                        </p>
                    )}
                </div>

                <form className="composer" onSubmit={e => { e.preventDefault(); send(); }}>
                    <input
                        ref={inputRef}
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder="Ask about TS…"
                        maxLength={1000}
                    />
                    <button className="send" disabled={busy || !input.trim()} aria-label="Send">➤</button>
                </form>

                <footer className="note">Details you share may be passed to TS so they can reply.</footer>
            </section>

            <button
                className={`bubble ${open ? "is-open" : ""}`}
                onClick={() => setOpen(o => !o)}
                aria-label={open ? "Close chat" : "Open chat"}
            >
                <span className="bubble-icon chat-icon">💬</span>
                <span className="bubble-icon close-icon">✕</span>
            </button>
        </div>
    );
}
