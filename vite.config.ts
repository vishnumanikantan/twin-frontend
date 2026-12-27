import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    lib: {
      entry: "src/element.tsx",
      name: "TsTwin",
      formats: ["iife"],
      fileName: () => "twin-widget.js",
    },
  },
});