/** Reads a number typed by the user. Accepts "12,50" as well as "12.50". Empty or invalid text gives undefined. */
export function parseNumber(text: string): number | undefined {
  const n = Number(text.replace(",", ".").trim());
  return text.trim() === "" || !Number.isFinite(n) ? undefined : n;
}
