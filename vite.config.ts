import { defineConfig } from "vite";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

// Static pages share one visual design in development and production.
export default defineConfig({
  server: { host: "::", port: 8080 },
  plugins: [{
    name: "static-page-routes",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = new URL(req.url || "/", "http://localhost");
        const path = url.pathname;
        if (path !== "/" && !path.includes("..") && !/\.[a-z0-9]+$/i.test(path)) {
          const file = path.replace(/\/$/, "") + "/index.html";
          if (existsSync(resolve("public", "." + file))) req.url = file + url.search;
        }
        next();
      });
    },
  }],
});
