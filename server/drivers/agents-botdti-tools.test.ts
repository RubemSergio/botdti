import { describe, expect, it } from "vitest";

import { availableTools, catalogProfileFromEnv, fullInputSchema } from "./agents-catalog.ts";
import { BOTDTI_TOOL_DEFINITIONS } from "./agents-botdti-tools.ts";

const listed = (env: Record<string, string>) => availableTools(catalogProfileFromEnv({ BOTDTI_BOT_ID: "botdti", BOTDTI_CHIEF_OF_STAFF: "1", ...env }));

describe("BotDTI's two notification tools on the wire", () => {
  const botdti = listed({ BOTDTI_BOTDTI: "1" }).slice(-2) as Array<{ name: string; inputSchema: Record<string, any> }>;

  it("are listed last, in this order, only with BOTDTI_BOTDTI", () => {
    expect(botdti.map((tool) => tool.name)).toEqual(["list_unread_notifications", "mark_notifications_read"]);
    for (const env of [{}, { BOTDTI_BOTDTI: "0" }, { BOTDTI_BOTDTI: "true" }] as Array<Record<string, string>>) {
      expect(listed(env).map((tool) => tool.name)).not.toEqual(expect.arrayContaining(["mark_notifications_read"]));
    }
  });

  it("keep flat, closed schemas with the required fields", () => {
    expect(botdti.map((tool) => [tool.inputSchema.type, tool.inputSchema.additionalProperties, Object.keys(tool.inputSchema.properties), tool.inputSchema.required ?? []])).toEqual([
      ["object", false, [], []],
      ["object", false, ["ids"], ["ids"]],
    ]);
    expect(botdti[1]!.inputSchema.properties.ids).toEqual({ type: "array", items: { type: "string" } });
    expect(fullInputSchema("mark_notifications_read")).toMatchObject({ properties: { ids: { type: "array", maxItems: 40 } } });
    expect(JSON.stringify(BOTDTI_TOOL_DEFINITIONS)).not.toMatch(/"(oneOf|anyOf|allOf|const|format)"/);
  });
});
