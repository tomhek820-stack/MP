import test from "node:test";
import assert from "node:assert/strict";
import {MOTION_NAMES} from "../motion/types";
import {MOTION_PRESETS} from "../motion/presets";
import {getMotionStyle} from "../motion/style";

test("motion library exposes ten unique named presets", () => {
  assert.equal(MOTION_NAMES.length, 10);
  assert.equal(new Set(MOTION_NAMES).size, 10);
  assert.deepEqual(MOTION_PRESETS.map((preset) => preset.name), [...MOTION_NAMES]);
});

test("every preset is hidden at entry and exit and visible during hold", () => {
  for (const name of MOTION_NAMES) {
    const first = getMotionStyle(name, 0, {totalFrames: 90, durationInFrames: 24, exitFrames: 18});
    const middle = getMotionStyle(name, 45, {totalFrames: 90, durationInFrames: 24, exitFrames: 18});
    const last = getMotionStyle(name, 89, {totalFrames: 90, durationInFrames: 24, exitFrames: 18});
    assert.equal(first.opacity, 0, name + " entry");
    assert.equal(middle.opacity, 1, name + " hold");
    assert.equal(last.opacity, 0, name + " exit");
  }
});

test("entry and exit meet without a transform jump", () => {
  const beforeExit = getMotionStyle("fade-up", 71, {totalFrames: 90, durationInFrames: 24, exitFrames: 18});
  const firstExit = getMotionStyle("fade-up", 72, {totalFrames: 90, durationInFrames: 24, exitFrames: 18});
  assert.equal(beforeExit.transform, firstExit.transform);
});

test("motion parameters are configurable and zero exit is supported", () => {
  const standard = getMotionStyle("fade-up", 0, {totalFrames: 60, durationInFrames: 20, exitFrames: 0});
  const custom = getMotionStyle("fade-up", 0, {totalFrames: 60, durationInFrames: 20, exitFrames: 0, distance: 140});
  assert.notEqual(standard.transform, custom.transform);
  assert.equal(getMotionStyle("fade-up", 59, {totalFrames: 60, durationInFrames: 20, exitFrames: 0}).opacity, 1);
});
