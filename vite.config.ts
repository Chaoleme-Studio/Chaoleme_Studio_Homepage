import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

function readInvitesEnabled(): boolean {
  const wrangler = JSON.parse(readFileSync(new URL("./wrangler.jsonc", import.meta.url), "utf8")) as {
    vars?: { INVITES_ENABLED?: string };
  };
  return wrangler.vars?.INVITES_ENABLED === "true";
}

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  define: {
    __CHATINSIGHT_INVITES_ENABLED__: JSON.stringify(readInvitesEnabled()),
  },
  server: {
    host: "0.0.0.0",
    port: 4173,
  },
});
