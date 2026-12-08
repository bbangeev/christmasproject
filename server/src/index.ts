import "dotenv/config";
import express from "express";
import { networkInterfaces } from "node:os";
import { SuggestRequest } from "./schema.js";
import { suggestGifts, hasApiKey } from "./ai.js";
import { sendError } from "./http.js";
import { findNearbyStores, isStoreType } from "./stores.js";
import { classRoutes } from "./classRoutes.js";

const app = express();
app.use(express.json({ limit: "100kb" }));

// Allow the Expo web version (a different port) to call this server.
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Token, X-Admin-Token");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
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
    res.status(400).json({ error: "Невалидни данни за човека.", details: parsed.error.issues });
    return;
  }
  try {
    res.json(await suggestGifts(parsed.data));
  } catch (error) {
    sendError(res, error);
  }
});

app.get("/api/stores", async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  const type = String(req.query.type ?? "");
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || !isStoreType(type)) {
    res.status(400).json({ error: "Липсва местоположение или вид магазин." });
    return;
  }
  try {
    res.json({ stores: await findNearbyStores(lat, lon, type) });
  } catch (error) {
    console.error(error);
    res.status(502).json({ error: "Не успяхме да заредим магазините наблизо. Опитайте пак след малко." });
  }
});

app.use("/api/groups", classRoutes());

const port = Number(process.env.PORT) || 3001;
/** This computer's Wi-Fi/LAN addresses, so you know what a phone should use. */
function lanAddresses(): string[] {
  return Object.values(networkInterfaces())
    .flat()
    .filter((a) => a && a.family === "IPv4" && !a.internal)
    .map((a) => a!.address);
}

app.listen(port, () => {
  console.log(`Gift server running on http://localhost:${port}`);
  for (const ip of lanAddresses()) {
    console.log(`  From a phone on the same Wi-Fi: http://${ip}:${port}`);
  }
  if (!hasApiKey()) {
    console.log("No ANTHROPIC_API_KEY set: running in demo mode with sample suggestions.");
  } else {
    console.log("API key found: real AI suggestions are on.");
  }
});
