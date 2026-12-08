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
    res.status(500).json({ error: "API ключът в server/.env не е валиден. Проверете го или го махнете за демо режим." });
  } else if (error instanceof Anthropic.RateLimitError) {
    res.status(429).json({ error: "Твърде много заявки. Изчакайте малко и опитайте пак." });
  } else if (error instanceof Anthropic.APIError) {
    res.status(502).json({ error: `AI услугата върна грешка (${error.status}). Опитайте пак след малко.` });
  } else {
    console.error(error);
    res.status(500).json({ error: "Нещо се обърка на сървъра. Опитайте пак." });
  }
}
