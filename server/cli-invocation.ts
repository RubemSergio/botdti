/** How this CLI was started, so every command it prints can be pasted as is: `npx botdti`, `pnpm botdti` in a
 * checkout, the Docker image's `docker compose exec botdti botdti` (BOTDTI_CLI_PREFIX), or plain `botdti`. */
export function cliPrefix(env: NodeJS.ProcessEnv = process.env, script = process.argv[1] ?? ""): string {
  const fixed = env.BOTDTI_CLI_PREFIX?.trim();
  if (fixed) return fixed;
  if (env.npm_lifecycle_event === "botdti") return "pnpm botdti";
  // npm 7+ runs an `npx` package from its cache's `_npx` folder (npm_command=exec alone also marks `npx vitest`).
  if (/[\\/]_npx[\\/]/.test(script)) return "npx botdti";
  return "botdti";
}

/** `botdti <rest>` the way this CLI was started. */
export function cliCommand(rest: string, env?: NodeJS.ProcessEnv, script?: string): string {
  return `${cliPrefix(env, script)} ${rest}`;
}
