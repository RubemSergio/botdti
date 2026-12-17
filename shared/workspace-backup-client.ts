// Exact app-owned browser state that belongs in an encrypted full backup.
// Never include cookies, authentication tokens, connection caches or unknown keys.
export const WORKSPACE_BACKUP_CLIENT_KEYS = [
  "botdti-drafts",
  "botdti-draft-attachments",
  "botdti-draft-send-ids",
  "botdti-draft-channel-modes",
  "botdti-skin",
  "botdti-show-threads",
  "botdti-show-run-card",
  "botdti-send-key",
  "botdti-color-user-bubbles",
  "botdti-chat-width",
  "botdti.sidebarDensity",
  "botdti.sidebarToolsLayout",
  "botdti.sidebarCollapsedSections.v1",
  "botdti.sidebarSectionOrder.v1",
  "botdti-analytics-opt-out",
  "botdti.remote-voice.v1",
] as const;

export type WorkspaceBackupClientState = Partial<Record<(typeof WORKSPACE_BACKUP_CLIENT_KEYS)[number], string>>;
