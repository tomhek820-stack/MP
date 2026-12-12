import {compileProject} from "./compile";

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  process.stderr.write("Usage: npm run director -- <brief.json> <output-project-dir>\n");
  process.exit(2);
}
compileProject(input, output).then((project) => {
  process.stdout.write(`Compiled ${project.title}: ${project.scenes.length} scenes → ${output}\n`);
}).catch((error: unknown) => {
  process.stderr.write(`Director error: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
