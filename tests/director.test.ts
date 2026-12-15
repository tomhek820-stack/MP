import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { compileProject } from "../src/director/compile";
import { normalizeProject, validateProject, totalFrames } from "../src/director/schema";
import { buildTimeline } from "../src/director/timeline";

const sceneOne = {
  id: "intro", durationSeconds: 2, duration: 2, startFrame: 0, endFrame: 60,
  visualMetaphor: "A precise light beam reveals the hidden mechanism.",
  visualStyle: "Warm editorial tabletop with realistic material detail.",
  cameraMotivation: "A slow push-in guides attention to the mechanism.",
  transitionOut: "The light beam sweeps into the next scene.",
  narrationSegment: "First, notice the hidden mechanism.",
  assets: ["assets/device.glb"],
  qaExpectations: ["The device silhouette remains unobstructed.", "The key mechanism is legible."],
  title: "Hello", preset: "luxury-title" as const, engine: "2d" as const, accent: "#C9A45C", action: "Reveal title",
  camera: { move: "push-in" as const, intensity: 0.5 }, transition: { type: "gold-wipe" as const, durationFrames: 12 }
};
const sceneTwo = {
  ...sceneOne, id: "hero", durationSeconds: 3, duration: 3, startFrame: 60, endFrame: 150,
  title: "Hero", preset: "product-reveal" as const, engine: "threejs" as const, accent: "#D6AE68", action: "Rotate product",
  camera: { move: "orbit" as const, intensity: 0.8 }
};
const valid = {
  slug: "test-film", title: "Test Film", creativeBrief: "A short cinematic product reveal.", language: "en" as const,
  width: 1920 as const, height: 1080 as const, fps: 30 as const, scenes: [sceneOne, sceneTwo]
};

test("validates all three supported delivery profiles and computes exact frames", () => {
  assert.equal(totalFrames(validateProject(valid)), 150);
  for (const [width, height] of [[1920, 1080], [1080, 1920], [1440, 1080]] as const) {
    assert.doesNotThrow(() => validateProject({ ...valid, width, height }));
  }
});

test("timeline is contiguous and frame-accurate", () => {
  const timeline = buildTimeline(validateProject(valid));
  assert.deepEqual(timeline.map(shot => [shot.from, shot.endExclusive]), [[0, 60], [60, 150]]);
});

test("preserves intentional scene overlaps while rejecting frame arithmetic conflicts", () => {
  const overlapping = { ...valid, scenes: [
    sceneOne,
    { ...sceneTwo, startFrame: 45, endFrame: 135 }
  ] };
  assert.deepEqual(buildTimeline(validateProject(overlapping)).map(shot => [shot.from, shot.endExclusive]), [[0, 60], [45, 135]]);
  assert.throws(() => validateProject({ ...valid, scenes: [sceneOne, { ...sceneTwo, endFrame: 149 }] }), /conflicting frame accounting/);
  assert.throws(() => buildTimeline({ ...valid, scenes: [sceneOne, { ...sceneTwo, endFrame: 149 }] } as never), /Timeline frame conflict/);
});

test("rejects every missing mandatory scene contract field", () => {
  const required = ["id", "duration", "startFrame", "endFrame", "visualMetaphor", "visualStyle", "cameraMotivation", "transitionOut", "narrationSegment", "assets", "qaExpectations"];
  for (const field of required) {
    const candidate = structuredClone(valid) as { scenes: Array<Record<string, unknown>> } & Record<string, unknown>;
    delete candidate.scenes[0][field];
    assert.throws(() => validateProject(candidate), new RegExp(field === "id" ? "Invalid or duplicate scene id" : field === "startFrame" || field === "endFrame" ? "conflicting frame accounting" : field === "duration" ? "requires a valid duration" : field === "assets" ? "requires a safe assets array" : field === "qaExpectations" ? "requires non-empty qaExpectations" : `requires ${field}`), `expected missing ${field} to fail`);
  }
});

test("rejects duplicate ids, invalid engines and unsafe audio paths", () => {
  assert.throws(() => validateProject({ ...valid, scenes: [sceneOne, { ...sceneTwo, id: "intro" }] }), /Invalid or duplicate/);
  assert.throws(() => validateProject({ ...valid, scenes: [{ ...sceneOne, engine: "web" as never }, sceneTwo] }), /Unsupported engine/);
  assert.throws(() => validateProject({ ...valid, audio: { soundtrack: "../secret.mp3" } }), /Invalid audio/);
});

test("validates frame-synchronized sound effects", () => {
  assert.doesNotThrow(() => validateProject({ ...valid, audio: { soundEffects: [{ src: "audio/hit.wav", startFrame: 20, durationFrames: 30, volume: 0.6 }] } }));
  assert.throws(() => validateProject({ ...valid, audio: { soundEffects: [{ src: "audio/hit.wav", startFrame: 140, durationFrames: 30, volume: 0.6 }] } }), /Invalid sound effect frame range/);
});

test("normalizes existing project.json and scenes.json layouts into the canonical contract", () => {
  const legacy = normalizeProject({
    title: "Legacy battery project", language: "ar", width: 1080, height: 1920, fps: 30,
    scenes: [
      { id: "hook", start: 0, duration: 5, title: "Hook", message: "A battery receives energy.", visual: "A battery fills." },
      { id: "detail", start: 5, duration: 5, title: "Detail", message: "The controller regulates current.", visual: "A chip controls current." }
    ]
  }, "battery-charge");
  assert.equal(legacy.scenes[0].startFrame, 0);
  assert.equal(legacy.scenes[1].startFrame, 150);
  assert.equal(legacy.scenes[1].endFrame, 300);
  assert.ok(legacy.scenes.every(scene => scene.visualMetaphor && scene.visualStyle && scene.cameraMotivation && scene.transitionOut && scene.narrationSegment && scene.qaExpectations.length));
});

test("compiles independent executable scene modules and storyboard", async () => {
  const dir = await mkdtemp(join(tmpdir(), "mp-director-"));
  const input = join(dir, "brief.json");
  const output = join(dir, "project");
  try {
    await writeFile(input, JSON.stringify(valid));
    await compileProject(input, output);
    const project = JSON.parse(await readFile(join(output, "project.json"), "utf8"));
    const story = JSON.parse(await readFile(join(output, "storyboard.json"), "utf8"));
    const scene = await readFile(join(output, "scenes", "scene_01.tsx"), "utf8");
    const blender = await readFile(join(output, "blender", "scene_02.py"), "utf8");
    assert.equal(project.scenes.length, 2);
    assert.equal(story.totalFrames, 150);
    assert.equal(story.shots[1].engine, "threejs");
    assert.equal(story.shots[0].visualMetaphor, sceneOne.visualMetaphor);
    assert.match(scene, /GeneratedScene/);
    assert.match(blender, /def build_scene/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("normalizes real approved legacy project and video files without rewriting their source layouts", async () => {
  const battery = normalizeProject(JSON.parse(await readFile("projects/battery-charge/scenes.json", "utf8")), "battery-charge");
  const gps = normalizeProject(JSON.parse(await readFile("projects/gps-location/project.json", "utf8")), "gps-location");
  const luxury = normalizeProject(JSON.parse(await readFile("projects/luxury-gold/project.json", "utf8")), "luxury-gold");
  const nfc = normalizeProject(JSON.parse(await readFile("videos/nfc-payment/scenes.json", "utf8")), "nfc-payment");
  assert.equal(totalFrames(battery), 900);
  assert.equal(totalFrames(gps), 900);
  assert.equal(totalFrames(luxury), 1350);
  assert.equal(totalFrames(nfc), 1200);
  assert.ok(buildTimeline(nfc).some((shot, index, all) => index > 0 && shot.from < all[index - 1].endExclusive));
  for (const project of [battery, gps, luxury, nfc]) {
    assert.ok(project.scenes.every(scene => scene.id && scene.visualMetaphor && scene.visualStyle && scene.cameraMotivation && scene.transitionOut && scene.narrationSegment && Array.isArray(scene.assets) && scene.qaExpectations.length > 0));
  }
});
