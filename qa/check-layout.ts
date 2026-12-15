import {readFileSync} from "node:fs";
import {checkLayout, type LayoutDocument} from "./layout";

const file = process.argv[2] ?? "qa/showcase-layout.json";
const document = JSON.parse(readFileSync(file, "utf8")) as LayoutDocument;
const issues = checkLayout(document);
if (issues.length) {
  console.error("LAYOUT_QA_FAIL");
  for (const issue of issues) console.error(`- ${issue}`);
  process.exitCode = 1;
} else {
  console.log(`LAYOUT_QA_PASS elements=${document.elements.length} canvas=${document.width}x${document.height} fps=${document.fps}`);
}
