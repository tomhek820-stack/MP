import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import manifest from "../public/assets/brands/manifest.json";
import {BrandDrawOn, getBrandRenderMode} from "../src/kit/brand-motion/BrandDrawOn";
import {BrandReveal} from "../src/kit/brand-motion/BrandReveal";
import {BrandConnection} from "../src/kit/brand-motion/BrandConnection";
import {BrandExit} from "../src/kit/brand-motion/BrandExit";
import {LucideConceptIcon} from "../src/kit/brand-motion/LucideConceptIcon";

test("unified manifest hashes, licenses and SVG XML are valid", () => {
  const result = execFileSync("python3", ["scripts/prepare-cairo-font.py"], {encoding: "utf8"});
  assert.match(result, /CAIRO_FONT_READY/);
  const output = execFileSync("python3", ["scripts/verify-brand-assets.py"], {encoding: "utf8"});
  assert.match(output, /BRAND_ASSETS_OK assets=19 svg=18 fonts=1/);
});

test("manifest covers required AI, developer, open-source and conceptual assets", () => {
  const names = new Set(manifest.assets.map(asset => asset.name));
  for (const name of ["OpenAI", "Claude", "Gemini", "Ollama", "Hugging Face", "Cursor", "GitHub", "Docker", "Linux", "Python", "FFmpeg", "Remotion", "Cairo"]) {
    assert.ok(names.has(name), `missing ${name}`);
  }
  assert.equal(new Set(manifest.assets.map(asset => asset.path)).size, manifest.assets.length);
  assert.ok(manifest.sources.every(source => source.licenseFile));
});

const svg = createElement("svg", {viewBox: "0 0 24 24", width: 24, height: 24},
  createElement("path", {d: "M1 1L23 23", fill: "none", stroke: "currentColor"}));

test("BrandReveal and BrandExit render responsive wrappers without forcing a distorted aspect ratio", () => {
  const reveal = renderToStaticMarkup(createElement(BrandReveal, {frame: 12, children: svg}));
  const exit = renderToStaticMarkup(createElement(BrandExit, {frame: 8, direction: "camera", children: svg}));
  assert.match(reveal, /data-brand-motion="reveal"/);
  assert.match(exit, /data-brand-motion="exit"/);
  assert.doesNotMatch(reveal, /height:24px/);
  assert.match(reveal, /max-width:100%/);
});

test("BrandDrawOn supports stroke, fill, gradient and complex manifest modes", () => {
  const stroke = renderToStaticMarkup(createElement(BrandDrawOn, {assetName: "Audio Waveform", frame: 12, children: svg}));
  const fill = renderToStaticMarkup(createElement(BrandDrawOn, {assetName: "OpenAI", frame: 12, children: svg}));
  const gradient = renderToStaticMarkup(createElement(BrandDrawOn, {assetName: "Gradient Signal", frame: 12, children: svg}));
  const complex = renderToStaticMarkup(createElement(BrandDrawOn, {assetName: "Remotion", frame: 12, children: svg}));
  assert.match(stroke, /data-brand-draw-mode="stroke"/);
  assert.match(stroke, /stroke-dasharray:1/);
  assert.match(fill, /data-brand-draw-mode="fill"/);
  assert.match(fill, /clip-path:inset/);
  assert.match(gradient, /data-brand-draw-mode="gradient"/);
  assert.match(complex, /data-brand-draw-mode="complex"/);
  assert.equal(getBrandRenderMode("not-in-manifest"), "unsupported");
});

test("unsupported assets fall back safely to BrandReveal", () => {
  const markup = renderToStaticMarkup(createElement(BrandDrawOn, {assetName: "Cairo", frame: 10, children: svg}));
  assert.match(markup, /data-brand-fallback="reveal"/);
  assert.match(markup, /data-brand-motion="reveal"/);
});

test("BrandConnection requires multiple tools and synchronizes active role badges", () => {
  const nodes = [
    {id: "source", name: "Source", role: "Input", logo: svg, activeFromFrame: 0},
    {id: "processor", name: "Processor", role: "Model", logo: svg, activeFromFrame: 10}
  ];
  const markup = renderToStaticMarkup(createElement(BrandConnection, {nodes, frame: 18}));
  assert.match(markup, /data-brand-motion="connection"/);
  assert.match(markup, /data-brand-role="source"/);
  assert.match(markup, /data-brand-node="processor"/);
  assert.match(markup, /preserveAspectRatio="xMidYMid meet"/);
  assert.throws(() => renderToStaticMarkup(createElement(BrandConnection, {nodes: [nodes[0]], frame: 0})), /at least two/);
});

test("manifest digest values are SHA-256 hex digests", () => {
  for (const asset of manifest.assets) assert.match(asset.sha256, /^[a-f0-9]{64}$/);
  const openai = readFileSync("public/assets/brands/openai.svg");
  assert.equal(createHash("sha256").update(openai).digest("hex"), manifest.assets.find(asset => asset.name === "OpenAI")?.sha256);
});

test("Lucide conceptual wrapper preserves its SVG viewBox and applies stroke styling", () => {
  const markup = renderToStaticMarkup(createElement(LucideConceptIcon, {name: "Audio Waveform", frame: 10, size: 40, color: "#44BBDD", children: svg}));
  assert.match(markup, /data-brand-draw-mode="stroke"/);
  assert.match(markup, /viewBox="0 0 24 24"/);
  assert.match(markup, /width="40"/);
  assert.match(markup, /height="40"/);
});
