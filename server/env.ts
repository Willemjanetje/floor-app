export const MISSING_KEY_MESSAGE =
  'Het voorbeeldprogramma start niet: OPENAI_API_KEY ontbreekt in .env. Zet de sleutel daar, niet in de telefoon-app.';

export function parseEnvFile(text: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separator = trimmed.indexOf('=');
    if (separator <= 0) continue;
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    const quoted =
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"));
    if (quoted) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

export function requireOpenAiKey(env: Record<string, string>): string {
  const key = env.OPENAI_API_KEY?.trim();
  if (!key) {
    throw new Error(MISSING_KEY_MESSAGE);
  }
  return key;
}

export function mergeOpenAiKey(
  fromFile: Record<string, string>,
  fromProcess: string | undefined,
): Record<string, string> {
  const merged = { ...fromFile };
  const processKey = fromProcess?.trim();
  if (processKey) {
    merged.OPENAI_API_KEY = processKey;
  }
  return merged;
}
