import { describe, expect, it } from "vitest";
import { movedHome, restoreWorkspacePaths } from "./workspace-backup-paths.ts";

// Rebased paths are joined with the platform's separator, so on Windows they come back with backslashes.
const slashes = (value: unknown) => JSON.parse(JSON.stringify(value).replaceAll("\\\\", "/"));

describe("restoreWorkspacePaths", () => {
  it("moves working folders in the old Mac home folder to the new one", () => {
    const paths = restoreWorkspacePaths("/Users/old/.botdti", "/Users/new/.botdti");
    const bot = { id: "bot", cwd: "/Users/old/botdti/site", tasks: [
      { threadId: "t", cwd: "/Users/old/botdti/site", resumeCursors: { claude: "kept" } },
      { threadId: "w", cwd: "/Users/old/.botdti/task-workspaces/bot/w" },
    ] };
    paths.definitions(bot, "bot");
    expect(slashes(bot)).toEqual({ id: "bot", cwd: "/Users/new/botdti/site", tasks: [
      { threadId: "t", cwd: "/Users/new/botdti/site", resumeCursors: { claude: "kept" } },
      { threadId: "w", cwd: "/Users/new/.botdti/task-workspaces/bot/w" },
    ] });
    expect(paths.text("Work in /Users/old/botdti/site and /Users/old/.botdti/files. Not /Users/older/x."))
      .toBe("Work in /Users/new/botdti/site and /Users/new/.botdti/files. Not /Users/older/x.");
    const message = { text: "hi", attachments: [{ path: "/Users/old/Desktop/a.png" }] };
    paths.message(message);
    expect(slashes(message.attachments[0]!.path)).toBe("/Users/new/Desktop/a.png");
    expect(paths.leftBehind()).toBeNull();
  });

  it("moves a Windows home folder the same way", () => {
    const paths = restoreWorkspacePaths("C:\\Users\\Old\\.botdti", "D:\\Users\\New\\.botdti");
    const room = { id: "room", cwd: "c:\\users\\old\\Projects\\site" };
    paths.definitions(room);
    expect(room.cwd.replaceAll("\\", "/")).toBe("D:/Users/New/Projects/site");
  });

  it("moves paths between Linux home folders whose names differ only by case", () => {
    const paths = restoreWorkspacePaths("/home/Ada/.botdti", "/home/ada/.botdti");
    const bot = { cwd: "/home/Ada/projects/site", tasks: [{ cwd: "/home/Ada/.botdti/workspaces/task" }] };
    const message = { text: "A file", attachments: [{ path: "/home/Ada/Documents/notes.txt" }] };
    paths.definitions(bot, "bot");
    paths.message(message);
    expect(slashes(bot)).toEqual({ cwd: "/home/ada/projects/site", tasks: [{ cwd: "/home/ada/.botdti/workspaces/task" }] });
    expect(slashes(message.attachments[0]!.path)).toBe("/home/ada/Documents/notes.txt");
    expect(paths.text("Work in /home/Ada/projects/site. Keep /home/ADAM/projects."))
      .toBe("Work in /home/ada/projects/site. Keep /home/ADAM/projects.");
  });

  it("matches a Windows home folder whatever the case of Users", () => {
    expect(movedHome("C:\\users\\Old\\.botdti", "D:\\Users\\New\\.botdti")).toEqual(["C:\\users\\Old", "D:\\Users\\New"]);
  });

  it("moves a working folder whose name Windows reserves, like con, between Macs", () => {
    const bot = { cwd: "/Users/old/con/site" };
    const paths = restoreWorkspacePaths("/Users/old/.botdti", "/Users/new/.botdti");
    paths.definitions(bot, "bot");
    expect(slashes(bot.cwd)).toBe("/Users/new/con/site");
    expect(paths.text("See /Users/old/con/site")).toBe("See /Users/new/con/site");
    const escape = { cwd: "/Users/old/../root/site" };
    paths.definitions(escape, "bot");
    expect(escape.cwd).toBe("/Users/old/../root/site");
  });

  it("leaves paths outside the home folder as they are", () => {
    const room = { cwd: "/Volumes/work/site" };
    restoreWorkspacePaths("/Users/old/.botdti", "/Users/new/.botdti").definitions(room);
    expect(room.cwd).toBe("/Volumes/work/site");
  });

  it("moves nothing for the same home, a Cloud home, another kind of computer or a data folder set elsewhere", () => {
    expect(movedHome("/Users/ada/.botdti", "/Users/ada/.botdti")).toBeNull();
    expect(movedHome("/Users/ada/.botdti", "/Users/Ada/.botdti")).toBeNull();
    expect(movedHome("/Users/ada/.botdti", "/var/lib/botdti/ada/.botdti")).toBeNull();
    expect(movedHome("/Users/ada/.botdti", "/home/ada/.botdti")).toBeNull();
    expect(movedHome("C:\\Users\\Ada\\.botdti", "/Users/ada/.botdti")).toBeNull();
    expect(movedHome("/Users/ada/data", "/Users/bo/data")).toBeNull();
    expect(movedHome("/home/ada/.botdti", "/home/bo/.botdti")).toEqual(["/home/ada", "/home/bo"]);
    const bot = { cwd: "/Users/ada/site" };
    restoreWorkspacePaths("/Users/ada/.botdti", "/var/lib/botdti/ada/.botdti").definitions(bot);
    expect(bot.cwd).toBe("/Users/ada/site");
  });
});
