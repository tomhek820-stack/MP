import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import {creativeOverlapViolations, creativeOverlapWarnings} from "../src/director/history";
const history=JSON.parse(readFileSync("videos/history.json","utf8"));const brief=(n:string)=>JSON.parse(readFileSync(`videos/${n}/brief.json`,"utf8"));
test("briefs specify complete 15-second vertical productions before implementation",()=>{for(const n of ["blue-sky","fictional-coffee"]){const b=brief(n);assert.deepEqual([b.format.width,b.format.height,b.format.fps,b.format.durationSeconds],[1080,1920,30,15]);assert.ok(b.scenes.length>=3);assert.ok(b.scenes.every((s:any)=>s.viewerMustUnderstand&&s.visualMetaphor&&s.motion&&s.background&&s.why));assert.equal(b.scenes.reduce((x:number,s:any)=>x+s.duration,0),15);}});
test("history detects repeated creative structures",()=>{const [a,b]=history.entries;assert.deepEqual(creativeOverlapWarnings([a,b]),[]);assert.ok(creativeOverlapWarnings([a,{...b,backgroundFingerprint:a.backgroundFingerprint}]).some(x=>x.includes("shared background")));assert.ok(creativeOverlapWarnings([a,{...b,motionSequence:a.motionSequence}]).some(x=>x.includes("repeated motion sequence")));});
test("the two productions share no scenes, background or motion sequence",()=>{const [a,b]=history.entries;assert.equal(a.sceneSignatures.filter((x:string)=>b.sceneSignatures.includes(x)).length,0);assert.notEqual(a.backgroundFingerprint,b.backgroundFingerprint);assert.notDeepEqual(a.motionSequence,b.motionSequence);});

test("history hard-fails unapproved creative reuse and accepts written direction justification",()=>{
 const [original,other]=history.entries;
 const repeated={...other,backgroundFingerprint:original.backgroundFingerprint};
 const violations=creativeOverlapViolations([original,repeated]);
 assert.ok(violations.some((message:string)=>message.includes("shared background fingerprint")));
 const justified={...repeated,justification:"This repeated background is required to demonstrate the before/after state in one continuous location."};
 assert.deepEqual(creativeOverlapViolations([original,justified]),[]);
});

test("history requires a substantive justification on the newer repeated entry",()=>{
 const [original,other]=history.entries;
 assert.ok(creativeOverlapViolations([original,{...other,motionSequence:original.motionSequence,justification:"same"}]).length>0);
 assert.deepEqual(creativeOverlapViolations([original,{...other,motionSequence:original.motionSequence,justification:"The same motion language is retained to make the two phases directly comparable."}]),[]);
});
