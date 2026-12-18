import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import proxyHandler from "./api/proxy.js";
import healthHandler from "./api/health.js";

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

  app.use(express.json({ limit: '4mb' }));
  app.use(express.urlencoded({ limit: '4mb', extended: true }));

  // Unified Serverless-compatible API Routes (same handlers used by Vercel)
  app.all("/api/proxy", (req, res) => proxyHandler(req, res));
  app.all("/api/health", (req, res) => healthHandler(req, res));

  // Vite middleware for development (auto-detects Cloud Run environment to serve production build)
  const isProduction = process.env.NODE_ENV === "production" || !!process.env.K_SERVICE || !!process.env.PORT;
  if (!isProduction) {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        allowedHosts: true
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
