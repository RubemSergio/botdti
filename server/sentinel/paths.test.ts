import { describe, expect, it } from "vitest";

import { defaultSentinelOut, isInside } from "./paths.ts";

describe("sentinel paths", () => {
  it("keeps Sentinel's files in the platform's state folder, outside the data dir", () => {
    expect(defaultSentinelOut("/Users/botdti/.botdti", "darwin", "/Users/botdti", {})).toBe("/Users/botdti/Library/Application Support/botdti-sentinel");
    expect(defaultSentinelOut("/home/botdti/.botdti", "linux", "/home/botdti", {})).toBe("/home/botdti/.local/state/botdti-sentinel");
    expect(defaultSentinelOut("/home/botdti/.botdti", "linux", "/home/botdti", { XDG_STATE_HOME: "/var/state/botdti" })).toBe("/var/state/botdti/botdti-sentinel");
    // a relative XDG_STATE_HOME is invalid by the spec and ignored
    expect(defaultSentinelOut("/home/botdti/.botdti", "linux", "/home/botdti", { XDG_STATE_HOME: "state" })).toBe("/home/botdti/.local/state/botdti-sentinel");
    expect(defaultSentinelOut("C:\\Users\\botdti\\.botdti", "win32", "C:\\Users\\botdti", { LOCALAPPDATA: "D:\\Local" })).toBe("D:\\Local\\botdti-sentinel");
  });

  it("gives any other data dir its own subfolder, the same one every time", () => {
    const other = defaultSentinelOut("/srv/botdti-data", "linux", "/home/botdti", {});
    expect(other).toMatch(/^\/home\/botdti\/\.local\/state\/botdti-sentinel\/data-[0-9a-f]{12}$/);
    expect(defaultSentinelOut("/srv/botdti-data", "linux", "/home/botdti", {})).toBe(other);
    expect(defaultSentinelOut("/srv/botdti-data-2", "linux", "/home/botdti", {})).not.toBe(other);
  });

  it("knows when a folder is inside another", () => {
    expect(isInside("/d/botdti/sentinel", "/d/botdti", "linux")).toBe(true);
    expect(isInside("/d/botdti", "/d/botdti", "linux")).toBe(true);
    expect(isInside("/d/botdti-sentinel", "/d/botdti", "linux")).toBe(false);
    expect(isInside("/d", "/d/botdti", "linux")).toBe(false);
    expect(isInside("C:\\d\\botdti\\x", "C:\\d\\botdti", "win32")).toBe(true);
    // A name that merely begins with two dots is a child; only ".." itself, or a step through it, leaves the folder.
    expect(isInside("/d/botdti/..notes", "/d/botdti", "linux")).toBe(true);
    expect(isInside("C:\\d\\botdti\\..notes", "C:\\d\\botdti", "win32")).toBe(true);
    expect(isInside("/d/botdti/..", "/d/botdti", "linux")).toBe(false);
    expect(isInside("/d/botdti/../botdti-other/x", "/d/botdti", "linux")).toBe(false);
    expect(isInside("C:\\d\\botdti\\..\\x", "C:\\d\\botdti", "win32")).toBe(false);
  });
});
