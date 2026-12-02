import "dotenv/config";
import express from "express";
import Anthropic from "@anthropic-ai/sdk";
import { SuggestRequest } from "./schema.js";
import { suggestGifts, hasApiKey, RefusedError } from "./ai.js";
import { findNearbyStores, isStoreType } from "./stores.js";

const app = express();
app.use(express.json({ limit: "100kb" }));

// Allow the Expo web version (a different port) to call this server.
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, demo: !hasApiKey() });
});

app.post("/api/suggestions", async (req, res) => {
  const parsed = SuggestRequest.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error.issues });
    return;
  }
  try {
    res.json(await suggestGifts(parsed.data));
  } catch (error) {
    if (error instanceof RefusedError) {
      res.status(422).json({ error: error.message });
    } else if (error instanceof Anthropic.AuthenticationError) {
      res.status(500).json({ error: "The API key in server/.env is not valid." });
    } else if (error instanceof Anthropic.RateLimitError) {
      res.status(429).json({ error: "Too many requests. Wait a moment and try again." });
    } else if (error instanceof Anthropic.APIError) {
      res.status(502).json({ error: `AI service error (${error.status})` });
    } else {
      console.error(error);
      res.status(500).json({ error: "Something went wrong while getting suggestions." });
    }
  }
});

app.get("/api/stores", async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  const type = String(req.query.type ?? "");
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || !isStoreType(type)) {
    res.status(400).json({ error: "lat, lon and a valid type are required" });
    return;
  }
  try {
    res.json({ stores: await findNearbyStores(lat, lon, type) });
  } catch (error) {
    console.error(error);
    res.status(502).json({ error: "Could not load nearby stores right now." });
  }
});

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => {
  console.log(`Gift server running on http://localhost:${port}`);
  if (!hasApiKey()) {
    console.log("No ANTHROPIC_API_KEY set: running in demo mode with sample suggestions.");
  }
});
