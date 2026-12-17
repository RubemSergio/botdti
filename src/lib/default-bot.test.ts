import { describe, expect, it } from "vitest";

import { chiefFor, meetsBotDTI, createChiefPatch, hiddenFromSidebar, INTRO_CHIPS, introChips, myDefaultBot, setupSteps, someoneElsesDefaultBot } from "./default-bot";
import { partitionSidebarBots } from "./sidebar-layout";
import type { DefaultBotFields } from "../../shared/default-bot";

const bot = (id: string, fields: DefaultBotFields = {}): DefaultBotFields & { id: string } => ({ id, ...fields });

describe("BotDTI in the sidebar", () => {
  it("leaves out a BotDTI whose Show switch is off, and on a Team Cloud other people's, but keeps the viewer's own", () => {
    const bots = [
      bot("botdti", { defaultBot: {} }),
      bot("ada-botdti", { defaultBot: { person: "ada@example.com" } }),
      bot("bea-botdti", { defaultBot: { person: "bea@example.com" } }),
      bot("writer"),
    ];
    const shown = (viewerEmail: string | null) => partitionSidebarBots(bots, { viewerEmail }).unsectionedBots.map((entry) => entry.id);
    expect(shown("ada@example.com")).toEqual(["botdti", "ada-botdti", "writer"]);
    expect(shown(null)).toEqual(["botdti", "writer"]);
    bots[0] = bot("botdti", { defaultBot: {}, sidebarHidden: true });
    expect(shown(null)).toEqual(["writer"]);
    expect(hiddenFromSidebar(bots[0]!, null)).toBe(true);
    expect(someoneElsesDefaultBot(bots[2]!, "ADA@example.com".toLowerCase())).toBe(true);
  });

  it("keeps a regular bot left with BotDTI's Show switch off (demoted while hidden) in the sidebar", () => {
    const bots = [bot("demoted", { sidebarHidden: true }), bot("writer")];
    expect(hiddenFromSidebar(bots[0]!, null)).toBe(false);
    expect(partitionSidebarBots(bots, { viewerEmail: null }).unsectionedBots.map((entry) => entry.id)).toEqual(["demoted", "writer"]);
  });

  it("finds the viewer's own BotDTI: their own on a team, the place's otherwise, none until the viewer is known", () => {
    const team = [bot("ada-botdti", { defaultBot: { person: "ada@example.com" } }), bot("writer")];
    expect(myDefaultBot(team, undefined)).toBeUndefined();
    expect(myDefaultBot(team, "ada@example.com")?.id).toBe("ada-botdti");
    expect(myDefaultBot(team, "bea@example.com")).toBeUndefined();
    const place = [bot("writer"), bot("botdti", { defaultBot: {} })];
    expect(myDefaultBot(place, null)?.id).toBe("botdti");
    expect(myDefaultBot(place, "owner@example.com")?.id).toBe("botdti");
  });
});

describe("BotDTI's identity is its mark, never its name", () => {
  it("keeps finding a renamed BotDTI for the Settings switch and the sidebar, and keeps it out of the list while its welcome is open", () => {
    const bots = [bot("writer"), { ...bot("botdti", { defaultBot: {} }), name: "Jarvis" }];
    expect(myDefaultBot(bots, null)?.id).toBe("botdti");
    expect(partitionSidebarBots(bots, { viewerEmail: null }).unsectionedBots.map((entry) => entry.id)).toEqual(["writer", "botdti"]);
    expect(partitionSidebarBots(bots, { viewerEmail: null, welcoming: "botdti" }).unsectionedBots.map((entry) => entry.id)).toEqual(["writer"]);
  });
});

describe("what BotDTI offers to set up", () => {
  const fresh = { aiReady: false, ownBots: 0, onCloud: false, team: false, remote: false, promotions: true };

  it("in Advanced mode, as on a new install before: an AI, bots, apps, the phone and the Cloud", () => {
    expect(setupSteps(fresh)).toEqual(["ai", "bots", "apps", "phone", "cloud"]);
    expect(setupSteps({ ...fresh, aiReady: true, onCloud: true })).toEqual(["bots", "apps", "phone"]);
    expect(setupSteps({ ...fresh, ownBots: 3 })).toEqual(["ai"]);
    expect(setupSteps({ ...fresh, team: true })).toEqual([]);
  });

  it("in Simple mode, chips for only what its look around found missing, in order: AI, apps, skills, phone, Cloud", () => {
    expect(introChips(fresh)).toEqual(["ai", "apps", "phone", "cloud"]);
    expect(introChips({ ...fresh, aiReady: true, importFound: true })).toEqual(["apps", "import", "phone", "cloud"]);
    expect(introChips({ ...fresh, aiReady: true, appsConnected: true, phonePaired: true })).toEqual(["cloud"]);
    expect(introChips({ ...fresh, aiReady: true, remote: true })).toEqual(["apps", "phone"]);
    expect(introChips({ ...fresh, aiReady: true, onCloud: true, importFound: false })).toEqual(["apps", "phone"]);
    expect(INTRO_CHIPS).toBe(3);
  });

  it("offers to turn notifications on only where they are known to be off, after the phone and before the Cloud", () => {
    expect(introChips({ ...fresh, aiReady: true, notificationsOff: true })).toEqual(["apps", "phone", "notify", "cloud"]);
    expect(introChips({ ...fresh, aiReady: true, appsConnected: true, phonePaired: true, notificationsOff: true })).toEqual(["notify", "cloud"]);
    expect(introChips({ ...fresh, aiReady: true, notificationsOff: false })).not.toContain("notify");
    expect(introChips({ ...fresh, aiReady: true })).not.toContain("notify");
    expect(introChips({ ...fresh, aiReady: true, ownBots: 2, notificationsOff: true })).toEqual([]);
    expect(introChips({ ...fresh, team: true, notificationsOff: true })).toEqual([]);
  });

  it("offers the Cloud only while Promotional messages are on; nothing else changes", () => {
    expect(setupSteps({ ...fresh, promotions: false })).toEqual(["ai", "bots", "apps", "phone"]);
    expect(introChips({ ...fresh, promotions: false })).toEqual(["ai", "apps", "phone"]);
    expect(introChips({ ...fresh, aiReady: true, appsConnected: true, phonePaired: true, notificationsOff: true, promotions: false })).toEqual(["notify"]);
  });

  it("never offers a bot (the sidebar's + adds one), nor nags a person who is set up or a Team Cloud member", () => {
    expect(introChips(fresh)).not.toContain("bots");
    expect(introChips({ ...fresh, aiReady: true, ownBots: 3, importFound: true })).toEqual([]);
    expect(introChips({ ...fresh, ownBots: 3 })).toEqual(["ai"]);
    expect(introChips({ ...fresh, team: true })).toEqual([]);
  });
});

describe("the first run's Chief step", () => {
  const botdti = { id: "botdti", defaultBot: {}, chiefOfStaff: true };

  it("shows for a BotDTI not yet introduced, where it is the Chief or there is none", () => {
    expect(meetsBotDTI([botdti], botdti)).toBe(true);
    expect(meetsBotDTI([{ ...botdti, chiefOfStaff: false }], { ...botdti, chiefOfStaff: false })).toBe(true);
  });

  it("is skipped where another bot is the Chief, once BotDTI has met the person, and with no BotDTI", () => {
    const other = { ...botdti, chiefOfStaff: false };
    expect(meetsBotDTI([other, { id: "research", chiefOfStaff: true }], other)).toBe(false);
    expect(meetsBotDTI([{ ...botdti, welcomed: true }], { ...botdti, welcomed: true })).toBe(false);
    expect(meetsBotDTI([{ id: "research" }], undefined)).toBe(false);
  });

  it("keeps a Chief in another department out of it", () => {
    const other = { ...botdti, chiefOfStaff: false };
    expect(meetsBotDTI([other, { id: "sales", chiefOfStaff: true, section: "Sales" }], other)).toBe(true);
  });
});

describe("who becomes the Chief of Staff on the first run", () => {
  type Candidate = { id: string; defaultBot?: { person?: string }; chiefOfStaff?: boolean; section?: string; hidden?: boolean };
  const botdti: Candidate = { id: "botdti", defaultBot: {}, chiefOfStaff: true };
  const research: Candidate = { id: "research" };

  it("finds the Chief in BotDTI's own department, never a department's or a hidden one", () => {
    expect(chiefFor([botdti, research], botdti)?.id).toBe("botdti");
    expect(chiefFor([{ ...botdti, chiefOfStaff: false }, { ...research, chiefOfStaff: true }], botdti)?.id).toBe("research");
    expect(chiefFor([{ ...botdti, chiefOfStaff: false }, { id: "sales", section: "Sales", chiefOfStaff: true }], botdti)).toBeUndefined();
    expect(chiefFor([{ ...botdti, chiefOfStaff: false }, { id: "old", chiefOfStaff: true, hidden: true }], botdti)).toBeUndefined();
  });

  it("the first run makes BotDTI the Chief only where there is none, and never takes the role from a Chief someone has", () => {
    expect(createChiefPatch({ defaultBot: {} }, undefined)).toEqual({ welcomed: true, chiefOfStaff: true });
    expect(createChiefPatch({ defaultBot: {} }, botdti)).toEqual({ welcomed: true });
    expect(createChiefPatch({ defaultBot: {}, sidebarHidden: true }, botdti), "back in the sidebar").toEqual({ welcomed: true, sidebarHidden: false });
  });
});
