import { describe, expect, it } from "vitest";
import { applyWorkspaceClientState, collectWorkspaceClientState } from "./workspace-backup-client";
import { SEND_KEY_KEY } from "./send-key";

function memory(values: Record<string, string>) {
  const entries = new Map(Object.entries(values));
  return { entries, getItem: (key: string) => entries.get(key) ?? null, setItem: (key: string, value: string) => { entries.set(key, value); }, removeItem: (key: string) => { entries.delete(key); } };
}

describe("full-backup browser state", () => {
  it("exports exact app drafts/preferences, never saved webhook credentials or auth/cache keys", () => {
    const storage = memory({ "botdti-drafts": "draft", "botdti-webhook-credentials": "private URL", "botdti-skin": "daylight", "auth-token": "secret", "botdti-connected-apps": "cached accounts", "botdti-email-gate": "identity", "botdti-pending-workspace-restore": "old" });
    expect(collectWorkspaceClientState(storage)).toEqual({ "botdti-drafts": "draft", "botdti-skin": "daylight" });
  });

  it("replaces only allowlisted keys and clears old drafts absent from the backup", () => {
    const storage = memory({ "botdti-drafts": "old", "botdti-draft-attachments": "old attachment", "auth-token": "keep", "botdti-webhook-credentials": "destination URL" });
    applyWorkspaceClientState({ "botdti-drafts": "restored", "botdti-show-threads": "false" }, storage);
    expect(Object.fromEntries(storage.entries)).toEqual({ "botdti-drafts": "restored", "botdti-show-threads": "false", "auth-token": "keep", "botdti-webhook-credentials": "destination URL" });
  });

  it("carries the run card visibility choice in a workspace backup", () => {
    const storage = memory({ "botdti-show-run-card": "0" });
    expect(collectWorkspaceClientState(storage)).toEqual({ "botdti-show-run-card": "0" });
    applyWorkspaceClientState({ "botdti-show-run-card": "1" }, storage);
    expect(storage.getItem("botdti-show-run-card")).toBe("1");
  });

  it("carries the send key choice in a workspace backup", () => {
    const storage = memory({ [SEND_KEY_KEY]: "mod-enter" });
    expect(collectWorkspaceClientState(storage)).toEqual({ "botdti-send-key": "mod-enter" });
    applyWorkspaceClientState({ "botdti-send-key": "enter" }, storage);
    expect(storage.getItem(SEND_KEY_KEY)).toBe("enter");
  });

  it("carries the message color choice and leaves older backups opted out", () => {
    const storage = memory({ "botdti-color-user-bubbles": "1" });
    expect(collectWorkspaceClientState(storage)).toEqual({ "botdti-color-user-bubbles": "1" });
    applyWorkspaceClientState({ "botdti-color-user-bubbles": "0" }, storage);
    expect(storage.getItem("botdti-color-user-bubbles")).toBe("0");
    applyWorkspaceClientState({}, storage);
    expect(storage.getItem("botdti-color-user-bubbles")).toBeNull();
  });

  it("carries the chat width choice and clears it for older backups", () => {
    const storage = memory({ "botdti-chat-width": "full" });
    expect(collectWorkspaceClientState(storage)).toEqual({ "botdti-chat-width": "full" });
    applyWorkspaceClientState({ "botdti-chat-width": "wide" }, storage);
    expect(storage.getItem("botdti-chat-width")).toBe("wide");
    applyWorkspaceClientState({}, storage);
    expect(storage.getItem("botdti-chat-width")).toBeNull();
  });

  it.each([null, [], { "auth-token": "injected" }, { "botdti-webhook-credentials": "source URL" }, { "botdti-drafts": 1 }])("rejects invalid client state before clearing anything (%j)", (value) => {
    const storage = memory({ "botdti-drafts": "old", "auth-token": "keep" });
    expect(() => applyWorkspaceClientState(value, storage)).toThrow("Invalid backup browser state");
    expect(Object.fromEntries(storage.entries)).toEqual({ "botdti-drafts": "old", "auth-token": "keep" });
  });

  it("rolls browser state back if restored values exceed storage quota", () => {
    const storage = memory({ "botdti-drafts": "old", "botdti-skin": "daylight", "auth-token": "keep" });
    const original = storage.setItem;
    storage.setItem = (key, value) => { if (value === "too large") throw new Error("quota"); original(key, value); };
    expect(() => applyWorkspaceClientState({ "botdti-drafts": "too large" }, storage)).toThrow("quota");
    expect(Object.fromEntries(storage.entries)).toEqual({ "botdti-drafts": "old", "botdti-skin": "daylight", "auth-token": "keep" });
  });
});
