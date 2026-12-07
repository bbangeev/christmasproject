import Anthropic from "@anthropic-ai/sdk";
import type { Response } from "express";
import { RefusedError } from "./ai.js";
import { DrawError } from "./classDraw.js";

/** Turns any error into a JSON answer with a message the app can show. */
export function sendError(res: Response, error: unknown) {
  if (error instanceof DrawError) {
    res.status(error.status).json({ error: error.message });
  } else if (error instanceof RefusedError) {
    res.status(422).json({ error: error.message });
  } else if (error instanceof Anthropic.AuthenticationError) {
    res.status(500).json({ error: "The API key in server/.env is not valid." });
  } else if (error instanceof Anthropic.RateLimitError) {
    res.status(429).json({ error: "Too many requests. Wait a moment and try again." });
  } else if (error instanceof Anthropic.APIError) {
    res.status(502).json({ error: `AI service error (${error.status})` });
  } else {
    console.error(error);
    res.status(500).json({ error: "Something went wrong." });
  }
}
