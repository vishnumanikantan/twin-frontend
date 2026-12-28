import { createRoot, type Root } from "react-dom/client";
import ChatWidget from "./ChatWidget";
import css from "./styles.css?inline";

class TwinElement extends HTMLElement {
    private root?: Root;

    connectedCallback() {
        if (this.root) return; // already mounted
        const shadow = this.attachShadow({ mode: "open" });
        const style = document.createElement("style");
        style.textContent = css;
        const mount = document.createElement("div");
        shadow.append(style, mount);

        this.root = createRoot(mount);
        this.root.render(<ChatWidget
            apiUrl={this.getAttribute("api-url") ?? ""}
            siteKey={this.getAttribute("site-key") ?? ""}
            host={this}
        />);
    }

    /** Open the chat from the page, optionally with a question filled in (not sent). */
    open(message?: string) {
        this.dispatchEvent(new CustomEvent("ts-twin:open", { detail: { message } }));
    }

    disconnectedCallback() {
        this.root?.unmount();
        this.root = undefined;
    }
}

if (!customElements.get("ts-twin")) {
    customElements.define("ts-twin", TwinElement);
}