// Side-effect import that scrubs ambient BOTDTI env before a module snapshots it (scripts/mcp-server.ts reads
// BOTDTI_URL / BOTDTI_PORT at evaluation). Import order is the contract: keep it above the module under test.
import { isAmbientBotdtiKey } from "./botdti-env.ts";

for (const key of Object.keys(process.env)) {
  if (isAmbientBotdtiKey(key)) delete process.env[key];
}
