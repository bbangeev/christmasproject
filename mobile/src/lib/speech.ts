import { Platform } from "react-native";

/**
 * Speech-to-text for long descriptions, in Bulgarian.
 *
 * - In the browser (Chrome, Edge, Safari) it uses the built-in Web Speech API.
 * - In an app build with native code (`npx expo run:android` / `run:ios`) it uses
 *   the expo-speech-recognition module.
 * - Expo Go does not include that native module, so there `dictationSupport()`
 *   returns "keyboard": the screen then explains how to use the microphone key
 *   on the phone's own keyboard, which also understands Bulgarian.
 */

export type DictationSupport = "web" | "native" | "keyboard";

export type DictationHandlers = {
  /** All text heard so far in this session: final words plus the words still being recognised. */
  onText: (text: string) => void;
  onEnd: () => void;
  onError: (message: string) => void;
};

export const DICTATION_LANG = "bg-BG";

/* eslint-disable @typescript-eslint/no-explicit-any */
type NativeModule = {
  requestPermissionsAsync(): Promise<{ granted: boolean }>;
  isRecognitionAvailable(): boolean;
  start(options: Record<string, unknown>): void;
  stop(): void;
  addListener(event: string, listener: (e: any) => void): { remove(): void };
};

let nativeModule: NativeModule | null | undefined;

function getNative(): NativeModule | null {
  if (nativeModule !== undefined) return nativeModule;
  nativeModule = null;
  if (Platform.OS === "web") return null;
  try {
    // Throws in Expo Go, where the native part is missing.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("expo-speech-recognition").ExpoSpeechRecognitionModule as NativeModule;
    if (mod?.isRecognitionAvailable?.()) nativeModule = mod;
  } catch {
    nativeModule = null;
  }
  return nativeModule;
}

function getWebRecognition(): any {
  if (Platform.OS !== "web" || typeof window === "undefined") return undefined;
  const w = window as any;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export function dictationSupport(): DictationSupport {
  if (getWebRecognition()) return "web";
  if (getNative()) return "native";
  return "keyboard";
}

const ERRORS: Record<string, string> = {
  "not-allowed": "Няма разрешение за микрофона. Разрешете го в настройките на браузъра или телефона.",
  "service-not-allowed": "Няма разрешение за разпознаване на реч на това устройство.",
  "audio-capture": "Не намерихме микрофон.",
  network: "Разпознаването на реч иска интернет връзка.",
  "language-not-supported": "Това устройство не разпознава български. Опитайте с микрофона на клавиатурата.",
};

function errorText(code: string | undefined): string {
  return (code && ERRORS[code]) || "Не успяхме да разпознаем речта. Опитайте пак.";
}

/** Joins recognised pieces with single spaces. */
export function joinSpeech(...parts: string[]): string {
  return parts.map((p) => p.trim()).filter(Boolean).join(" ");
}

/** Starts listening. Returns a function that stops it. */
export async function startDictation(handlers: DictationHandlers): Promise<() => void> {
  const Web = getWebRecognition();
  if (Web) return startWeb(new Web(), handlers);
  const native = getNative();
  if (native) return startNative(native, handlers);
  throw new Error("Гласовото въвеждане не е налично тук. Използвайте микрофона на клавиатурата.");
}

function startWeb(rec: any, { onText, onEnd, onError }: DictationHandlers): () => void {
  rec.lang = DICTATION_LANG;
  rec.continuous = true;
  rec.interimResults = true;
  rec.onresult = (event: any) => {
    let final = "";
    let interim = "";
    for (let i = 0; i < event.results.length; i++) {
      const piece = event.results[i][0]?.transcript ?? "";
      if (event.results[i].isFinal) final = joinSpeech(final, piece);
      else interim = joinSpeech(interim, piece);
    }
    onText(joinSpeech(final, interim));
  };
  rec.onerror = (event: any) => {
    if (event.error !== "aborted" && event.error !== "no-speech") onError(errorText(event.error));
  };
  rec.onend = () => onEnd();
  rec.start();
  return () => rec.stop();
}

async function startNative(mod: NativeModule, { onText, onEnd, onError }: DictationHandlers): Promise<() => void> {
  const permission = await mod.requestPermissionsAsync();
  if (!permission.granted) throw new Error(errorText("not-allowed"));

  let final = "";
  const subs = [
    mod.addListener("result", (e: { isFinal: boolean; results: { transcript: string }[] }) => {
      const piece = e.results?.[0]?.transcript ?? "";
      if (!e.isFinal) return onText(joinSpeech(final, piece));
      // iOS repeats everything said so far; Android sends only the new sentence.
      final = piece.startsWith(final) ? piece : joinSpeech(final, piece);
      onText(final);
    }),
    mod.addListener("error", (e: { error: string }) => {
      if (e.error !== "aborted" && e.error !== "no-speech") onError(errorText(e.error));
    }),
    mod.addListener("end", () => {
      subs.forEach((s) => s.remove());
      onEnd();
    }),
  ];
  mod.start({ lang: DICTATION_LANG, interimResults: true, continuous: true, addsPunctuation: true });
  return () => mod.stop();
}
