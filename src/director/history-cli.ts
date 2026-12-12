import {readFileSync} from "node:fs";
import {creativeOverlapWarnings,CreativeHistoryEntry} from "./history";
const history=JSON.parse(readFileSync("videos/history.json","utf8")) as {entries:CreativeHistoryEntry[]};
const warnings=creativeOverlapWarnings(history.entries);
if(warnings.length){for(const warning of warnings)process.stderr.write(`CREATIVE_HISTORY_WARNING: ${warning}\n`);process.exitCode=0;}
else process.stdout.write(`CREATIVE_HISTORY_CLEAR: ${history.entries.length} productions; no repeated composition, motion sequence, background or scene signature.\n`);
