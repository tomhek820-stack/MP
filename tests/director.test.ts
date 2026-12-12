import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp, readFile, rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {compileProject} from "../src/director/compile";
import {validateProject, totalFrames} from "../src/director/schema";

const valid = {
  title: "Test",
  width: 1920,
  height: 1080,
  fps: 30,
  scenes: [{id: "intro", durationSeconds: 2, title: "Hello", preset: "title" as const}]
};

test("validates production profile and computes exact frame count", () => {
  assert.equal(totalFrames(validateProject(valid)), 60);
});

test("rejects duplicate scene ids and unsupported profiles", () => {
  assert.throws(() => validateProject({...valid, scenes: [...valid.scenes, {...valid.scenes[0]}]}), /Duplicate scene id/);
  assert.throws(() => validateProject({...valid, fps: 24}), /30 FPS/);
});

test("compiles a brief into project.json and timed storyboard", async () => {
  const dir = await mkdtemp(join(tmpdir(), "mp-director-"));
  const input = join(dir, "brief.json");
  const output = join(dir, "generated");
  try {
    await (await import("node:fs/promises")).writeFile(input, JSON.stringify(valid));
    await compileProject(input, output);
    const project = JSON.parse(await readFile(join(output, "project.json"), "utf8"));
    const storyboard = await readFile(join(output, "storyboard.md"), "utf8");
    assert.equal(project.scenes[0].id, "intro");
    assert.match(storyboard, /0.00s–2.00s/);
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});
