import test from "node:test";
import assert from "node:assert/strict";
import {checkLayout, type LayoutDocument} from "../qa/layout";

const base: LayoutDocument = {
  width: 1920, height: 1080, fps: 30, maxCharsPerSecond: 18,
  elements: [{id: "title", text: "Readable title", x: 200, y: 200, width: 800, height: 100, startFrame: 0, endFrame: 90}],
};

test("layout QA accepts an in-frame readable title", () => {
  assert.deepEqual(checkLayout(base), []);
});

test("layout QA detects text leaving the frame", () => {
  assert.match(checkLayout({...base, elements: [{...base.elements[0], x: 1500}]}).join(" "), /exits/);
});

test("layout QA detects simultaneous text overlap", () => {
  const second = {...base.elements[0], id: "subtitle", text: "Subtitle"};
  assert.match(checkLayout({...base, elements: [base.elements[0], second]}).join(" "), /overlaps/);
});

test("layout QA detects insufficient reading time", () => {
  const fast = {...base.elements[0], text: "A very long line that cannot be read in a fraction of a second", endFrame: 5};
  assert.match(checkLayout({...base, elements: [fast]}).join(" "), /reading speed/);
});
