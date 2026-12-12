import {mkdir, readFile, writeFile} from "node:fs/promises";
import {dirname, resolve} from "node:path";
import {ProjectSpec, totalFrames, validateProject} from "./schema";

export async function compileProject(inputPath: string, outputDir: string): Promise<ProjectSpec> {
  const input = JSON.parse(await readFile(resolve(inputPath), "utf8")) as unknown;
  const project = validateProject(input);
  const target = resolve(outputDir);
  await mkdir(target, {recursive: true});
  await writeFile(resolve(target, "project.json"), JSON.stringify(project, null, 2) + "\n");
  let cursor = 0;
  const rows = project.scenes.map((scene, index) => {
    const frames = Math.round(scene.durationSeconds * project.fps);
    const start = cursor;
    cursor += frames;
    return `| ${index + 1} | ${scene.id} | ${(start / project.fps).toFixed(2)}s–${(cursor / project.fps).toFixed(2)}s | ${frames} | ${scene.preset} | ${scene.title} |`;
  });
  const storyboard = [
    `# Storyboard — ${project.title}`, "",
    `- Format: ${project.width}×${project.height} @ ${project.fps} FPS`,
    `- Duration: ${(totalFrames(project) / project.fps).toFixed(2)} seconds`,
    `- Scenes: ${project.scenes.length}`, "",
    "| # | Scene | Time | Frames | Motion preset | On-screen title |",
    "|---:|---|---:|---:|---|---|", ...rows, "",
    "## Direction notes", "",
    "- Scene animation is generated from the selected preset and frame position.",
    "- Scene boundaries use deterministic opacity/scale transitions.",
    "- Soundtrack and voice-over are optional project assets; add an audio path only when the file exists.",
    "- This local compiler validates and structures a director-authored brief. It does not claim to call an AI model."
  ].join("\n");
  await writeFile(resolve(target, "storyboard.md"), storyboard + "\n");
  return project;
}
