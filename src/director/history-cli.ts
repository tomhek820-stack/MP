import { readFileSync } from "node:fs";
import { creativeOverlapViolations, CreativeHistoryEntry } from "./history";

const history = JSON.parse(readFileSync("videos/history.json", "utf8")) as { entries: CreativeHistoryEntry[] };
const violations = creativeOverlapViolations(history.entries);
if (violations.length) {
  for (const violation of violations) process.stderr.write(`CREATIVE_HISTORY_HARD_FAIL: ${violation}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`CREATIVE_HISTORY_CLEAR: ${history.entries.length} productions; no unapproved repeated composition, motion sequence, background or scene signature.\n`);
}
