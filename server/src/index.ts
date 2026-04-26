import express from "express";
import cors from "cors";
import { createPool } from "./db.js";
import { createRouter } from "./routes.js";
import { buildCandidateStore } from "./store.js";

const app = express();

const corsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:5173";
app.use(cors({ origin: corsOrigin }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));

const pool = createPool();
const store = await buildCandidateStore(pool);

app.use("/api", createRouter(store));

app.use((err: any, _req: any, res: any, _next: any) => {
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${port} (storage: ${store.mode})`);
});
