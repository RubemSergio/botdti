// A shell exporting BOTDTI_* / BOTDTI_* leaks them into every child and import-time env snapshot.

const AMBIENT_PREFIXES = ["BOTDTI_", "BOTDTI_"] as const;

export function isAmbientBotdtiKey(key: string): boolean {
  return AMBIENT_PREFIXES.some((prefix) => key.startsWith(prefix));
}

export function stripBotdtiEnv(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const clean: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(env)) {
    if (!isAmbientBotdtiKey(key)) clean[key] = value;
  }
  return clean;
}

export function childEnv(overrides: Record<string, string> = {}): NodeJS.ProcessEnv {
  return { ...stripBotdtiEnv(process.env), ...overrides };
}
