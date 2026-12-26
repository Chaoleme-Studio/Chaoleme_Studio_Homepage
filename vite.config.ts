import { existsSync, readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

function readInvitesEnabled(): boolean {
  const wrangler = JSON.parse(readFileSync(new URL("./wrangler.jsonc", import.meta.url), "utf8")) as {
    vars?: { INVITES_ENABLED?: string };
  };
  return wrangler.vars?.INVITES_ENABLED === "true";
}

/**
 * Dev-only middleware: exposes gitignored .local/vault-seed.json strictly on the
 * local Vite dev server so production builds never bundle plaintext private URLs.
 */
function localVaultSeedPlugin(): Plugin {
  const seedUrl = new URL("./.local/vault-seed.json", import.meta.url);
  return {
    name: "local-vault-seed-dev-only",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/__dev/vault-seed", (req, res, next) => {
        if (req.method !== "GET") return next();
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        if (!existsSync(seedUrl)) {
          res.statusCode = 200;
          res.end("[]");
          return;
        }
        res.statusCode = 200;
        res.end(readFileSync(seedUrl, "utf8"));
      });
    },
  };
}

export default defineConfig({
  plugins: [vue(), tailwindcss(), localVaultSeedPlugin()],
  define: {
    __CHATINSIGHT_INVITES_ENABLED__: JSON.stringify(readInvitesEnabled()),
  },
  server: {
    host: "0.0.0.0",
    port: 4173,
  },
});
