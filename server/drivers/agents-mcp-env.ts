import { TOOL_BRIDGE_ENV } from "./agents-bridge.ts";
import { TOOL_LIMIT_ENV } from "../tool-count-limit.ts";
import { TOOL_SCHEMA_PROFILE_ENV } from "../tool-schema-profile.ts";
import { DEFER_TOOLS_ENV } from "./agents-claude-defer.ts";

/** The settings the harness gives the agents MCP server, and the only ones a request may carry over HTTP. */
export const AGENTS_MCP_ENV = ["BOTDTI_BOT_ID", "BOTDTI_THREAD_ID", "BOTDTI_EXTERNAL_RUNTIME", "BOTDTI_CHIEF_OF_STAFF",
  "BOTDTI_SKILL_AUTHORING_ENABLED", "BOTDTI_SKILL_BURGER", "BOTDTI_MEMORY_ENABLED", "BOTDTI_SHARED_COMPUTERS_ENABLED", "BOTDTI_CLOUD_HOME", "BOTDTI_VOICE_NOTES", "BOTDTI_SPEECH",
  "BOTDTI_X_RESEARCH", "BOTDTI_RESEARCH", "BOTDTI_TEAM_PEOPLE", "BOTDTI_TEAM_BOARD", "BOTDTI_BOTDTI", "BOTDTI_COMPUTER_SELECTION", "BOTDTI_ROOM", "BOTDTI_IMAGE_GENERATION", "BOTDTI_VIDEO_GENERATION", "BOTDTI_MEETINGS", "BOTDTI_APP_HOSTING", "BOTDTI_TOOLS_OFF", "BOTDTI_LOCAL_VM", "BOTDTI_TEAMMATE_SKILLS", TOOL_BRIDGE_ENV, TOOL_LIMIT_ENV,
  // The engine's schema profile: the URL form carries it as the stdio proxy's environment does.
  TOOL_SCHEMA_PROFILE_ENV,
  // Claude's deferred catalog: the URL form carries it as the stdio proxy's environment does.
  DEFER_TOOLS_ENV] as const;
