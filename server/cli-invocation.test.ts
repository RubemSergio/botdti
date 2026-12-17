import { describe, expect, it } from "vitest";

import { cliCommand, cliPrefix } from "./cli-invocation.ts";

describe("cliPrefix", () => {
  it("prints commands the way the CLI was started", () => {
    expect(cliPrefix({}, "/home/me/.npm/_npx/1a2b/node_modules/botdti/dist-server/botdti.js")).toBe("npx botdti");
    expect(cliPrefix({ npm_command: "exec" }, "/repo/node_modules/vitest/vitest.mjs"), "another tool run by npx").toBe("botdti");
    expect(cliPrefix({ npm_lifecycle_event: "botdti" }, "/repo/server/botdti.ts")).toBe("pnpm botdti");
    expect(cliPrefix({ BOTDTI_CLI_PREFIX: "docker compose exec botdti botdti" }, "/app/dist-server/botdti.js")).toBe("docker compose exec botdti botdti");
    expect(cliPrefix({}, "/usr/lib/node_modules/botdti/dist-server/botdti.js")).toBe("botdti");
    expect(cliCommand("pair", {}, "C:\\Users\\me\\AppData\\Local\\npm-cache\\_npx\\9\\node_modules\\botdti\\x.js")).toBe("npx botdti pair");
  });
});
