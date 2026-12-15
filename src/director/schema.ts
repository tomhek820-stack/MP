export type SceneEngine = "2d" | "threejs" | "blender";
export type ScenePreset = "luxury-title" | "product-reveal" | "kinetic-type" | "feature-orbit" | "material-closeup" | "hero-endcard";
export type DeliveryProfile = { width: 1920; height: 1080 } | { width: 1080; height: 1920 } | { width: 1440; height: 1080 };

export interface SceneSpec {
  id: string;
  durationSeconds: number;
  /** Canonical duration in seconds; retained alongside durationSeconds for older render components. */
  duration: number;
  startFrame: number;
  /** Exclusive frame boundary. */
  endFrame: number;
  visualMetaphor: string;
  visualStyle: string;
  cameraMotivation: string;
  transitionOut: string;
  narrationSegment: string;
  assets: string[];
  qaExpectations: string[];
  title: string;
  subtitle?: string;
  preset: ScenePreset;
  engine: SceneEngine;
  accent: string;
  action: string;
  camera: { move: "push-in" | "orbit" | "pan-left" | "pan-right" | "locked"; intensity: number };
  transition: { type: "gold-wipe" | "dissolve" | "cut"; durationFrames: number };
}
export interface SoundEffectSpec { src: string; startFrame: number; durationFrames: number; volume: number }
export interface ProjectAudio { voiceover?: string; soundtrack?: string; soundEffects?: SoundEffectSpec[] }
export type ProjectSpec = DeliveryProfile & {
  slug: string;
  title: string;
  creativeBrief: string;
  language: "ar" | "en";
  fps: 30;
  scenes: SceneSpec[];
  audio?: ProjectAudio;
};

const presets: ScenePreset[] = ["luxury-title", "product-reveal", "kinetic-type", "feature-orbit", "material-closeup", "hero-endcard"];
const engines: SceneEngine[] = ["2d", "threejs", "blender"];
const safeAsset = (v: string) => v.length > 0 && !v.startsWith("/") && !v.split(/[\\/]/).includes("..") && !v.includes("\\");
const isRecord = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const requiredText = (value: unknown, field: string, sceneId: string): string => {
  if (typeof value !== "string" || value.trim().length === 0) throw new Error(`Scene ${sceneId} requires ${field}`);
  return value.trim();
};
const profileIsValid = (width: unknown, height: unknown): width is number =>
  (width === 1920 && height === 1080) || (width === 1080 && height === 1920) || (width === 1440 && height === 1080);

/**
 * Strictly validates the canonical Director contract. Legacy project layouts must first pass
 * through normalizeProject(), which maps their existing scene fields without changing source files.
 */
export function validateProject(input: unknown): ProjectSpec {
  if (!isRecord(input)) throw new Error("Project must be a JSON object");
  const p = input as unknown as Partial<ProjectSpec>;
  if (!p.slug || !/^[a-z0-9][a-z0-9-]{1,39}$/.test(p.slug)) throw new Error("slug must be a lowercase project identifier");
  if (!p.title || typeof p.title !== "string" || p.title.length > 120) throw new Error("title is required (max 120 characters)");
  if (!p.creativeBrief || typeof p.creativeBrief !== "string" || p.creativeBrief.trim().length < 12) throw new Error("creativeBrief must describe the production");
  if (p.language !== "ar" && p.language !== "en") throw new Error("language must be ar or en");
  if (!profileIsValid(p.width, p.height) || p.fps !== 30) throw new Error("Supported profiles: 1920x1080, 1080x1920, 1440x1080 at 30 FPS");
  if (!Array.isArray(p.scenes) || p.scenes.length < 2 || p.scenes.length > 40) throw new Error("A project requires 2–40 scenes");

  const ids = new Set<string>();
  let cursor = 0;
  for (const [i, raw] of p.scenes.entries()) {
    if (!isRecord(raw)) throw new Error(`scenes[${i}] must be an object`);
    const s = raw as unknown as SceneSpec;
    if (typeof s.id !== "string" || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(s.id) || ids.has(s.id)) throw new Error(`Invalid or duplicate scene id: ${String(s.id)}`);
    ids.add(s.id);
    if (!Number.isFinite(s.durationSeconds) || s.durationSeconds <= 0 || s.durationSeconds > 120 || s.duration !== s.durationSeconds) throw new Error(`Scene ${s.id} requires a valid duration`);
    const expectedFrames = Math.round(s.durationSeconds * p.fps);
    if (!Number.isInteger(s.startFrame) || !Number.isInteger(s.endFrame) || s.startFrame < 0 || s.startFrame > cursor || s.endFrame - s.startFrame !== expectedFrames) {
      throw new Error(`Scene ${s.id} has conflicting frame accounting: expected a ${expectedFrames}-frame range starting between 0 and ${cursor}, received ${s.startFrame}–${s.endFrame}`);
    }
    cursor = Math.max(cursor, s.endFrame);
    requiredText(s.visualMetaphor, "visualMetaphor", s.id);
    requiredText(s.visualStyle, "visualStyle", s.id);
    requiredText(s.cameraMotivation, "cameraMotivation", s.id);
    requiredText(s.transitionOut, "transitionOut", s.id);
    requiredText(s.narrationSegment, "narrationSegment", s.id);
    if (!Array.isArray(s.assets) || !s.assets.every(a => typeof a === "string" && safeAsset(a))) throw new Error(`Scene ${s.id} requires a safe assets array`);
    if (!Array.isArray(s.qaExpectations) || s.qaExpectations.length === 0 || !s.qaExpectations.every(q => typeof q === "string" && q.trim().length > 0)) throw new Error(`Scene ${s.id} requires non-empty qaExpectations`);
    requiredText(s.title, "title", s.id);
    requiredText(s.action, "action", s.id);
    if (!presets.includes(s.preset)) throw new Error(`Unsupported preset for ${s.id}`);
    if (!engines.includes(s.engine)) throw new Error(`Unsupported engine for ${s.id}`);
    if (!/^#[0-9a-fA-F]{6}$/.test(s.accent)) throw new Error(`Invalid accent for ${s.id}`);
    if (!s.camera || !["push-in", "orbit", "pan-left", "pan-right", "locked"].includes(s.camera.move) || !Number.isFinite(s.camera.intensity) || s.camera.intensity < 0 || s.camera.intensity > 2) throw new Error(`Invalid camera plan for ${s.id}`);
    if (!s.transition || !["gold-wipe", "dissolve", "cut"].includes(s.transition.type) || !Number.isInteger(s.transition.durationFrames) || s.transition.durationFrames < 0 || s.transition.durationFrames > Math.floor(s.durationSeconds * 15)) throw new Error(`Invalid transition for ${s.id}`);
  }
  if (p.audio) {
    for (const key of ["voiceover", "soundtrack"] as const) {
      const v = p.audio[key];
      if (v !== undefined && (typeof v !== "string" || !safeAsset(v))) throw new Error(`Invalid audio asset path: ${key}`);
    }
    for (const cue of p.audio.soundEffects ?? []) {
      if (!cue || typeof cue.src !== "string" || !safeAsset(cue.src)) throw new Error("Invalid sound effect path");
      if (!Number.isInteger(cue.startFrame) || cue.startFrame < 0 || !Number.isInteger(cue.durationFrames) || cue.durationFrames < 1 || cue.startFrame + cue.durationFrames > cursor) throw new Error("Invalid sound effect frame range");
      if (!Number.isFinite(cue.volume) || cue.volume < 0 || cue.volume > 1) throw new Error("Sound effect volume must be between 0 and 1");
    }
  }
  return p as ProjectSpec;
}

/** Maps the existing project.json and scenes.json variants into the one canonical scene contract. */
export function normalizeProject(input: unknown, fallbackSlug?: string): ProjectSpec {
  if (!isRecord(input)) throw new Error("Project must be a JSON object");
  const raw = input;
  const format = isRecord(raw.format) ? raw.format : raw;
  const width = format.width;
  const height = format.height;
  if (!profileIsValid(width, height)) throw new Error("Unsupported or missing project dimensions");
  const fps = format.fps;
  if (fps !== 30) throw new Error("Only 30 FPS projects are supported");
  const rawScenes = raw.scenes;
  if (!Array.isArray(rawScenes)) throw new Error("Project scenes must be an array");
  const slug = typeof raw.slug === "string" ? raw.slug : fallbackSlug;
  const language = raw.language === "en" ? "en" : "ar";
  const title = typeof raw.title === "string" ? raw.title : slug ?? "Untitled production";
  const creativeBrief = typeof raw.creativeBrief === "string" ? raw.creativeBrief : `Existing production ${title}; normalized from its current project structure.`;
  let cursor = 0;
  const scenes = rawScenes.map((item, index): SceneSpec => {
    if (!isRecord(item)) throw new Error(`scenes[${index}] must be an object`);
    const id = typeof item.id === "string" ? item.id : `scene-${index + 1}`;
    const durationSeconds = typeof item.durationSeconds === "number" ? item.durationSeconds
      : typeof item.duration === "number" ? item.duration
      : typeof item.start === "number" && typeof item.end === "number" ? item.end - item.start
      : typeof item.start === "number" && typeof item.duration === "number" ? item.duration
      : typeof item.startFrame === "number" && typeof item.endFrame === "number" ? (item.endFrame - item.startFrame) / fps : 0;
    const frames = Math.round(durationSeconds * fps);
    const startFrame = typeof item.startFrame === "number" ? item.startFrame
      : typeof item.start === "number" ? Math.round(item.start * fps) : cursor;
    const endFrame = typeof item.endFrame === "number" ? item.endFrame
      : typeof item.end === "number" ? Math.round(item.end * fps) : startFrame + frames;
    cursor = Math.max(cursor, endFrame);
    const titleText = typeof item.title === "string" ? item.title : id;
    const action = typeof item.action === "string" ? item.action
      : typeof item.visual === "string" ? item.visual
      : typeof item.message === "string" ? item.message
      : typeof item.text === "string" ? item.text : titleText;
    const preset = presets.includes(item.preset as ScenePreset) ? item.preset as ScenePreset : "kinetic-type";
    const engine = engines.includes(item.engine as SceneEngine) ? item.engine as SceneEngine : "2d";
    const accent = typeof item.accent === "string" && /^#[0-9a-fA-F]{6}$/.test(item.accent) ? item.accent : "#00D9FF";
    const cameraMove = isRecord(item.camera) && ["push-in", "orbit", "pan-left", "pan-right", "locked"].includes(String(item.camera.move)) ? item.camera.move as SceneSpec["camera"]["move"] : "locked";
    const cameraIntensity = isRecord(item.camera) && typeof item.camera.intensity === "number" ? item.camera.intensity : 0.25;
    const transitionType = isRecord(item.transition) && ["gold-wipe", "dissolve", "cut"].includes(String(item.transition.type)) ? item.transition.type as SceneSpec["transition"]["type"] : "cut";
    const transitionFrames = isRecord(item.transition) && typeof item.transition.durationFrames === "number" ? item.transition.durationFrames : 0;
    const narrationSegment = typeof item.narrationSegment === "string" ? item.narrationSegment
      : typeof item.message === "string" ? item.message
      : typeof item.text === "string" ? item.text : "No narration; communicate the visual information without voiceover.";
    const assets = Array.isArray(item.assets) ? item.assets.filter((a): a is string => typeof a === "string") : [];
    const qaExpectations = Array.isArray(item.qaExpectations) ? item.qaExpectations.filter((q): q is string => typeof q === "string")
      : ["Keep the primary subject legible and inside the safe frame.", "Motion must communicate the stated visual metaphor."];
    return {
      id, durationSeconds, duration: durationSeconds, startFrame, endFrame,
      visualMetaphor: typeof item.visualMetaphor === "string" ? item.visualMetaphor : action,
      visualStyle: typeof item.visualStyle === "string" ? item.visualStyle : `Context-led ${engine} treatment; avoid generic glass-card styling.`,
      cameraMotivation: typeof item.cameraMotivation === "string" ? item.cameraMotivation : `Camera movement supports: ${action}`,
      transitionOut: typeof item.transitionOut === "string" ? item.transitionOut : typeof item.transition === "string" ? item.transition : transitionType,
      narrationSegment, assets, qaExpectations: qaExpectations.length ? qaExpectations : ["Primary action and subject remain clear."],
      title: titleText, subtitle: typeof item.subtitle === "string" ? item.subtitle : undefined,
      preset, engine, accent, action,
      camera: { move: cameraMove, intensity: cameraIntensity },
      transition: { type: transitionType, durationFrames: transitionFrames }
    };
  });
  const audio = isRecord(raw.audio) ? {
    voiceover: typeof raw.audio.voiceover === "string" ? raw.audio.voiceover : undefined,
    soundtrack: typeof raw.audio.soundtrack === "string" ? raw.audio.soundtrack : undefined,
    soundEffects: Array.isArray(raw.audio.soundEffects) ? raw.audio.soundEffects as SoundEffectSpec[] : undefined
  } : undefined;
  return validateProject({ slug, title, creativeBrief, language, width, height, fps, scenes, audio });
}

export const totalFrames = (p: ProjectSpec): number => p.scenes.reduce((max, scene) => Math.max(max, scene.endFrame), 0);
