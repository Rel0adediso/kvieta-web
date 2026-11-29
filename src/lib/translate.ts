import translations from "../content/tr.json";
const dictionary: Record<string, string> = translations;
const normalize = (value: string) => value.replace(/\s+/g, " ").trim();
const escape = (value: string) => value.replace(/[.*+?^$${}()|[\]\\]/g, "\\$&");
const patterns = Object.entries(dictionary)
  .filter(([key]) => key.includes("{{0}}"))
  .map(([key, value]) => ({
    pattern: new RegExp(
      "^" +
        key
          .split(/\{\{\d+\}\}/)
          .map(escape)
          .join("(.+?)") +
        "$",
    ),
    value,
  }));
export function translateText<T>(input: T, language: string): T {
  if (language !== "tr" || typeof input !== "string") return input;
  const key = normalize(input);
  let translated = dictionary[key];
  if (translated === undefined)
    for (const item of patterns) {
      const match = item.pattern.exec(key);
      if (match) {
        translated = item.value.replace(/\{\{(\d+)\}\}/g, (_, n) => match[Number(n) + 1] ?? "");
        break;
      }
    }
  if (translated === undefined) return input;
  return (input.match(/^\s*/)?.[0] + translated + (input.match(/\s*$/)?.[0] ?? "")) as T;
}
