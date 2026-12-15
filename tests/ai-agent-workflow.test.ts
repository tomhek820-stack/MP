import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {validateProject} from "../src/director/schema";

const project=JSON.parse(readFileSync("videos/ai-agent-workflow/brief.json","utf8"));

test("AI Agent Workflow brief passes the canonical scene schema",()=>{
  const validated=validateProject(project);
  assert.equal(validated.width,1080);
  assert.equal(validated.height,1920);
  assert.equal(validated.fps,30);
  assert.equal(validated.scenes.length,5);
});

test("AI Agent Workflow has exact continuous 30-second frame accounting",()=>{
  let cursor=0;
  for(const scene of project.scenes){
    assert.equal(scene.startFrame,cursor,scene.id);
    assert.equal(scene.endFrame-scene.startFrame,180,scene.id);
    assert.ok(scene.visualMetaphor && scene.visualStyle && scene.cameraMotivation && scene.transitionOut);
    assert.ok(scene.narrationSegment && Array.isArray(scene.assets) && scene.qaExpectations.length>0);
    cursor=scene.endFrame;
  }
  assert.equal(cursor,900);
});

test("AI Agent Workflow uses the four approved local brand marks",()=>{
  const brandScene=project.scenes.find((scene:any)=>scene.id==="brand-handoff");
  assert.ok(brandScene.assets.includes("public/assets/brands/openai.svg"));
  assert.ok(brandScene.assets.includes("public/assets/brands/claude.svg"));
  assert.ok(brandScene.assets.includes("projects/three-ai-tools/assets/gemini.svg"));
  assert.ok(brandScene.assets.includes("public/assets/brands/github.svg"));
});
