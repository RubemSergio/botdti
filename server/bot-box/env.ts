// The environment a boxed process gets: an allow-list, never the server's whole environment. The drivers already strip
// the workspace credentials and every BOTDTI_CLOUD_ setting before a spawn (server/config.ts stripWorkspaceCredentialEnv);
// this is the second gate, applied at the box boundary, so a name a driver forgot never reaches a bot's shell.

/** Names a bot's engine, its tools and the proxies BotDTI starts inside the box may read. */
export const BOX_ENV_NAMES: ReadonlySet<string> = new Set([
  "PATH", "HOME", "USER", "LOGNAME", "SHELL", "HOSTNAME", "PWD",
  "LANG", "LANGUAGE", "TZ", "TERM", "COLORTERM", "TMPDIR", "NO_COLOR", "FORCE_COLOR", "CI", "DEBUG",
  "NODE_ENV", "NODE_OPTIONS", "NODE_EXTRA_CA_CERTS", "NODE_USE_ENV_PROXY", "SSL_CERT_FILE", "SSL_CERT_DIR", "CURL_CA_BUNDLE",
  "HTTP_PROXY", "HTTPS_PROXY", "NO_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "no_proxy", "all_proxy",
  "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_CACHE_HOME", "XDG_RUNTIME_DIR", "DISPLAY", "WAYLAND_DISPLAY",
  "AGENT_BROWSER_EXECUTABLE_PATH", "BROWSER", "BASH_MAX_TIMEOUT_MS", "ELECTRON_RUN_AS_NODE", "PYTHONUNBUFFERED", "PYTHONDONTWRITEBYTECODE",
  "GIT_AUTHOR_NAME", "GIT_AUTHOR_EMAIL", "GIT_COMMITTER_NAME", "GIT_COMMITTER_EMAIL",
  // Antigravity's native CLI keeps each profile's Google sign-in in that profile's own file only while this is set
  // (server/drivers/antigravity-acp.ts sets a fixed value); without it, it waits on an OS keyring the box does not have.
  "SSH_CONNECTION",
  // The engines' own telemetry opt-outs, set while usage data is off.
  "QWEN_TELEMETRY_ENABLED", "QWEN_USAGE_STATISTICS_ENABLED",
]);

/** The one SSH_CONNECTION value a box may see (server/drivers/antigravity-acp.ts starts the native CLI with it). */
export const BOX_SSH_CONNECTION = "127.0.0.1 0 127.0.0.1 0";

/** BotDTI's own variables a boxed process reads: what the harness sets for a bot's engine, its hooks and the MCP
 * proxies it starts. Security: no other `BOTDTI_` name passes, whatever the operator set on the server (an SMTP URL, a
 * token); env.test.ts lists every `BOTDTI_` name the server knows, so a new one needs a decision. */
export const BOX_ENV_BOTDTI_NAMES: ReadonlySet<string> = new Set([
  "BOTDTI_HARNESS_URL", "BOTDTI_BOT_ID", "BOTDTI_THREAD_ID", "BOTDTI_COMMS_TOKEN", "BOTDTI_EXTERNAL_RUNTIME",
  "BOTDTI_CHIEF_OF_STAFF", "BOTDTI_BOTDTI", "BOTDTI_SKILL_AUTHORING_ENABLED", "BOTDTI_SKILL_BURGER", "BOTDTI_MEMORY_ENABLED", "BOTDTI_SHARED_COMPUTERS_ENABLED",
  "BOTDTI_VOICE_NOTES", "BOTDTI_SPEECH", "BOTDTI_X_RESEARCH", "BOTDTI_RESEARCH", "BOTDTI_TEAM_PEOPLE", "BOTDTI_TEAM_BOARD", "BOTDTI_COMPUTER_SELECTION", "BOTDTI_ROOM",
  "BOTDTI_IMAGE_GENERATION", "BOTDTI_VIDEO_GENERATION", "BOTDTI_MEETINGS", "BOTDTI_APP_HOSTING", "BOTDTI_TOOLS_OFF", "BOTDTI_LOCAL_VM", "BOTDTI_TEAMMATE_SKILLS", "BOTDTI_AGENTS_TOOL_BRIDGE", "BOTDTI_AGENTS_DEFER_TOOLS", "BOTDTI_TOOL_LIMIT", "BOTDTI_TOOL_SCHEMA_PROFILE",
  "BOTDTI_TOOL_LIST_SHARE", "BOTDTI_TOOL_LIST_RECORD", "BOTDTI_MCP_TEXT_ONLY", "BOTDTI_MCP_CLOCK_DIR",
  "BOTDTI_MCP_CONFIG", "BOTDTI_MCP_RESTART", "BOTDTI_MCP_RESULT_BUDGET",
  "BOTDTI_HOOK_URL", "BOTDTI_HOOK_TOKEN_FILE", "BOTDTI_HOOK_TIMEOUT_MS", "BOTDTI_PERMISSION_TOOL_SCOPE",
  "BOTDTI_CONNECTOR_UPSTREAM_URL", "BOTDTI_CONNECTOR_UPSTREAM_HEADERS", "BOTDTI_CONNECTOR_TOKEN", "BOTDTI_CONNECTOR_ALLOWED_TOOLS",
  "BOTDTI_CONNECTOR_SERVICE_SLUGS", "BOTDTI_CONNECTOR_APP_TOOLS", "BOTDTI_CONNECTOR_APP_TOOL_NAMES",
  "BOTDTI_GATE_NAME", "BOTDTI_GATE_UPSTREAM", "BOTDTI_GATE_BUDGET", "BOTDTI_GATE_SPILL_DIR", "BOTDTI_GATE_SPILL_HINT", "BOTDTI_GATE_TOOL_SCOPE",
  "BOTDTI_GATE_DIRECTORY", "BOTDTI_GATE_SEARCH", "BOTDTI_GATE_RECORD", "BOTDTI_GATE_APPS", "BOTDTI_REMOTE_MCP_SERVER", "BOTDTI_REMOTE_MCP_DIRECTORY", "BOTDTI_REMOTE_MCP_APPS",
  "BOTDTI_CONTROL_URL", "BOTDTI_CONTROL_TOKEN", "BOTDTI_COMPUTER_JOURNAL", "BOTDTI_CUA_ARGS", "BOTDTI_CUA_COMMAND", "BOTDTI_CUA_PLATFORM", "BOTDTI_HOST_FILES",
  "BOTDTI_PHONE_TOKEN", "BOTDTI_ADB_PATH", "BOTDTI_RESOURCES_PATH", "BOTDTI_CODEX_AUTH_SOCKET", "BOTDTI_CODEX_AUTH_SECRET",
  "BOTDTI_COPILOT_MCP_CONFIG", "BOTDTI_BROWSER_PROFILE", "BOTDTI_BOX_PROBE", "BOTDTI_EXTRA_PATH", "BOTDTI_TEST_SEALED_PATH",
]);
/** Families of the same, one variable per server or kind: a harness MCP server's token, a gated or remote server's config,
 * and a saved Skill Burger's inputs, which its shell steps read as BOTDTI_ARG_<NAME> (set per step, never from the server's own environment). */
export const BOX_ENV_BOTDTI_PREFIXES: readonly string[] = ["BOTDTI_MCP_TOKEN_", "BOTDTI_GATE_CONFIG_", "BOTDTI_REMOTE_MCP_CONFIG_", "BOTDTI_ARG_"];

/** Prefixes of the engines' own settings and keys (T0b replaces the keys with per-turn broker tokens). */
export const BOX_ENV_PREFIXES: readonly string[] = [
  "LC_", "BOTDTI_", "NPM_CONFIG_", "npm_config_",
  "ANTHROPIC_", "CLAUDE_", "CODEX_", "OPENAI_", "OPENCODE_", "OPENROUTER_", "GEMINI_", "GOOGLE_", "GROK_", "XAI_",
  "MISTRAL_", "CEREBRAS_", "GROQ_", "GREENFERENCE_", "MODELGO_", "META_", "MINIMAX_", "KIMI_", "MOONSHOT_", "CURSOR_", "FACTORY_", "CLINE_", "HERMES_",
  "QODER_", "MUSE_", "PI_", "DWEB_", "UNSLOTH_", "FAKE_CLAUDE_", "MCP_", "ANTIGRAVITY_", "AGY_",
];

/** Never, whatever the allow-list says: the control plane's settings and secrets, and the server's own placement. The
 * CLI's session token and server address (server/headless/client.ts) too: nothing in a box reads them, and one an
 * operator set on the server would otherwise pass under the engines' BOTDTI_ prefix. */
export const BOX_ENV_NEVER: ReadonlySet<string> = new Set([
  "BOTDTI_LICENSE_KEY", "BOTDTI_INSTALLATION_CREDENTIAL", "BOTDTI_LOOPBACK_TRUST", "BOTDTI_CLOUD_SECRETS_FD", "BOTDTI_CLOUD_CLOCK_FD",
  "BOTDTI_DATA_DIR", "BOTDTI_STATIC_DIR", "BOTDTI_DUCKDB_DIR", "BOTDTI_PORT", "BOTDTI_WEBHOOK_PORT",
  "BOTDTI_TOKEN", "BOTDTI_URL",
]);
export const BOX_ENV_NEVER_PREFIXES: readonly string[] = ["BOTDTI_CLOUD_"];

/** Inherited keys an engine prefix admits, but which belong to that one engine: they pass only into a spawn that lists
 * them in `allow` (its driver's credentialEnv), so a boxed Codex never gets Qoder's token. */
export const BOX_ENV_OWN_ENGINE_ONLY: ReadonlySet<string> = new Set(["QODER_PERSONAL_ACCESS_TOKEN"]);


/** `allow` is what one spawn vouches for: the keys the person saved for its engine, under whatever name that engine reads
 * (NANO_GPT_API_KEY, OPENCODE_API_KEY). Security: it lifts the allow-list and `deny` for that process only, and never for
 * a name of BotDTI's own (`BOTDTI_`) or one on the never-list. */
export function boxEnvironmentAllows(name: string, deny: ReadonlySet<string> = new Set(), allow: ReadonlySet<string> = new Set()): boolean {
  if (BOX_ENV_NEVER.has(name) || BOX_ENV_NEVER_PREFIXES.some((prefix) => name.startsWith(prefix))) return false;
  if (allow.has(name) && !name.startsWith("BOTDTI_")) return true;
  if (deny.has(name) || BOX_ENV_OWN_ENGINE_ONLY.has(name)) return false;
  if (name.startsWith("BOTDTI_")) return BOX_ENV_BOTDTI_NAMES.has(name) || BOX_ENV_BOTDTI_PREFIXES.some((prefix) => name.startsWith(prefix));
  return BOX_ENV_NAMES.has(name) || BOX_ENV_PREFIXES.some((prefix) => name.startsWith(prefix));
}

/** The box's environment: the allowed names of `env` with a value, in a fresh object. `deny` adds names (the workspace
 * credentials) that are refused even when a prefix would allow them. */
export function boxEnvironment(
  env: Record<string, string | undefined>,
  deny: ReadonlySet<string> = new Set(),
  allow: ReadonlySet<string> = new Set(),
): Record<string, string> {
  const kept: Record<string, string> = {};
  for (const [name, value] of Object.entries(env)) {
    if (value === undefined || !boxEnvironmentAllows(name, deny, allow)) continue;
    // Security: only the fixed value an engine is started with passes, never the server's own SSH session (its addresses).
    if (name === "SSH_CONNECTION" && value !== BOX_SSH_CONNECTION) continue;
    kept[name] = value;
  }
  return kept;
}

/** The names of `env` that hold the value `instance` gave them: what the environment configured for one engine instance
 * (its saved keys) put in a spawn, for that spawn's `allowEnv`. */
export function instanceEnvNames(instance: Readonly<Record<string, string>>, env: Record<string, string | undefined>): string[] {
  return Object.keys(instance).filter((name) => env[name] !== undefined && env[name] === instance[name]);
}

/** One engine spawn's `allowEnv`: the instance's saved keys, and those of the driver's own keys (`credentialEnv`) that are
 * set in `env` and pass only where that engine vouches for them. */
export function spawnAllowEnv(instance: Readonly<Record<string, string>>, env: Record<string, string | undefined>, credentialEnv: readonly string[] = []): string[] {
  return [...instanceEnvNames(instance, env), ...credentialEnv.filter((name) => BOX_ENV_OWN_ENGINE_ONLY.has(name) && env[name] !== undefined)];
}
