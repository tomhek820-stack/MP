#!/usr/bin/env python3
"""Playwright audit of the selected real Remotion component in @remotion/player."""
from __future__ import annotations
import argparse, json, shutil, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from event_contact_sheet import extract_event_markers

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--video",required=True)
    parser.add_argument("--contracts",default="qa/composition-contracts.json")
    parser.add_argument("--out",default="out/qa/chromium-report.json")
    parser.add_argument("--port",type=int,default=3333)
    args=parser.parse_args()
    out=Path(args.out); out.parent.mkdir(parents=True,exist_ok=True)
    config=json.loads(Path(args.contracts).read_text(encoding="utf-8"))
    if args.video not in config["compositions"]: raise SystemExit(f"Unknown selected render project: {args.video}")
    selected=config["compositions"][args.video]
    composition=selected["composition"]
    timeline=extract_event_markers(selected["timeline"],metadata_path=selected.get("metadata"),
        default_transition_frames=config.get("defaultTransitionFrames",18))
    wanted={"scene_start","scene_midpoint","pre_transition","post_transition","brand_reveal_complete"}
    markers=[m for m in timeline["markers"] if m["kind"] in wanted]
    frames=sorted({m["frame"] for m in markers})
    if not frames: raise SystemExit("Selected composition contract produced no scene/event frames")

    # The Player harness imports the same React composition components and Cairo HOC
    # registered by src/index.tsx / src/three-ai-tools-index.tsx. It is not a mock page.
    subprocess.run(["python3","projects/three-ai-tools/build_motion_timing.py"],check=True)
    public_qa=Path("public/qa"); public_qa.mkdir(parents=True,exist_ok=True)
    shutil.copyfile("qa/composition-player.html",public_qa/"composition-player.html")
    esbuild=Path("node_modules/.bin/esbuild")
    if not esbuild.exists(): raise RuntimeError("esbuild executable is missing after npm ci")
    bundle_dir=public_qa/"player-bundle"
    if bundle_dir.exists(): shutil.rmtree(bundle_dir)
    bundle_dir.mkdir(parents=True,exist_ok=True)
    subprocess.run([str(esbuild),"qa/composition-player.tsx","--bundle","--splitting","--platform=browser","--format=esm",
        "--target=es2020",f"--outdir={bundle_dir}","--entry-names=composition-player"],check=True)
    server_log=out.parent/"composition-player-server.log"
    with server_log.open("w",encoding="utf-8") as log:
        server=subprocess.Popen(["python3","-m","http.server",str(args.port),"--bind","127.0.0.1","--directory","public"],
            stdout=log,stderr=subprocess.STDOUT)
    report={"browser":"Chromium","selectedVideo":args.video,"composition":composition,
        "entryPoint":selected["entryPoint"],"timelineSource":selected["timeline"],"fps":timeline["fps"],
        "durationInFrames":timeline["totalFrames"],"sampleFrames":frames,"frameAudits":[],"checks":[]}
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(headless=True,args=["--no-sandbox"])
            page=browser.new_page(viewport={"width":1600,"height":1200},device_scale_factor=1)
            browser_events=[]
            page.on("console",lambda msg:browser_events.append({"type":"console","level":msg.type,"text":msg.text[:500]}))
            page.on("pageerror",lambda exc:browser_events.append({"type":"pageerror","text":str(exc)[:1000],"stack":getattr(exc,"stack","")[:3000]}))
            page.on("requestfailed",lambda req:browser_events.append({"type":"requestfailed","url":req.url[:500],"error":req.failure}))
            page.on("response",lambda res:browser_events.append({"type":"http_error","status":res.status,"url":res.url[:500]}) if res.status>=400 else None)
            url=f"http://127.0.0.1:{args.port}/qa/composition-player.html?video={args.video}"
            last_error=None
            for _ in range(60):
                if server.poll() is not None: raise RuntimeError(f"Player asset server exited; see {server_log}")
                try:
                    page.goto(url,wait_until="domcontentloaded",timeout=10000)
                    break
                except Exception as exc:
                    last_error=exc;time.sleep(1)
            else: raise RuntimeError(f"Player asset server did not respond: {last_error}")
            try:
                page.wait_for_function("() => window.__MP_QA_READY === true || Boolean(window.__MP_QA_ERROR)",timeout=60000)
            except Exception as wait_error:
                diagnostics=page.evaluate("""() => ({ready:window.__MP_QA_READY,error:window.__MP_QA_ERROR,
                  body:(document.body?.innerText||'').slice(0,1200),rootCount:document.querySelectorAll('[data-remotion-container],[data-qa-player-root]').length,
                  currentFrame:window.__MP_QA_CURRENT_FRAME,html:document.documentElement.outerHTML.slice(0,3000)})""")
                raise RuntimeError(f"Player failed to initialize: {diagnostics}; browserEvents={browser_events[:30]}; wait={wait_error}")
            if page.evaluate("() => window.__MP_QA_ERROR || null"):
                raise RuntimeError("Actual composition Player error: "+page.evaluate("() => window.__MP_QA_ERROR"))
            font_diagnostics=page.evaluate("""async () => {
              let loaded=[];
              try { loaded=await document.fonts.load('32px Cairo'); } catch(error) {}
              await document.fonts.ready;
              return {check:document.fonts.check('32px Cairo'),loadedCount:loaded.length,
                faces:[...document.fonts].map(face=>({family:face.family,status:face.status,weight:face.weight}))};
            }""")
            preview_selector="[data-remotion-container]"
            if page.locator(preview_selector).count()==0: preview_selector="[data-qa-player-root]"
            if page.locator(preview_selector).count()==0:
                raise RuntimeError("Player mounted without a discoverable composition container: "+page.locator("body").inner_text()[:1000])
            preview=page.main_frame
            width,height=(1920,1080) if composition in ("MPLuxuryAd","MPMotionAll60") else (1080,1920)
            safe=config["landscapeSafeArea"] if width>height else config["portraitSafeArea"]

            for frame_number in frames:
                seek_ok=page.evaluate("(frame) => window.__MP_QA_SEEK ? window.__MP_QA_SEEK(frame) : false",frame_number)
                if not seek_ok: raise RuntimeError(f"PlayerRef could not seek selected composition to frame {frame_number}")
                page.wait_for_function("(frame) => window.__MP_QA_CURRENT_FRAME === frame",arg=frame_number,timeout=10000)
                page.wait_for_timeout(100)
                audit=page.evaluate("""(args) => {
                  const root=document.querySelector(args.selector);
                  if(!root) return {error:'composition root not found'};
                  const rr=root.getBoundingClientRect(),sx=args.width/rr.width,sy=args.height/rr.height;
                  const effectiveOpacity=(el)=>{let opacity=1;for(let n=el;n;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden')return 0;const attr=n.getAttribute&&n.getAttribute('opacity');const value=attr!==null?Number(attr):Number(s.opacity);if(Number.isFinite(value))opacity*=value;if(n===root)break;}return opacity;};
                  const elements=[...root.querySelectorAll('text,div,span,p,h1,h2,h3')].filter(el=>{
                    const text=(el.innerText||el.textContent||'').trim(),r=el.getBoundingClientRect();
                    const leaf=el.tagName.toLowerCase()==='text'||el.children.length===0;
                    return leaf&&text&&r.width>0&&r.height>0&&effectiveOpacity(el)>.05;
                  });
                  const boxes=elements.map(el=>{
                    const r=el.getBoundingClientRect(),text=(el.innerText||el.textContent||'').trim(),s=getComputedStyle(el);
                    const range=document.createRange();range.selectNodeContents(el);const tr=range.getBoundingClientRect();
                    return {tag:el.tagName.toLowerCase(),text:text.slice(0,100),x:(r.left-rr.left)*sx,y:(r.top-rr.top)*sy,
                      right:(r.right-rr.left)*sx,bottom:(r.bottom-rr.top)*sy,width:r.width*sx,height:r.height*sy,
                      direction:s.direction,font:s.fontFamily,opacity:effectiveOpacity(el),textWidth:tr.width*sx};
                  });
                  const arabic=boxes.filter(b=>/[\u0600-\u06ff]/.test(b.text));
                  const visualEls=[...root.querySelectorAll('img,video,canvas,[data-brand-motion],[data-brand-node],[data-qa-bounds]')].filter(el=>{
                    const r=el.getBoundingClientRect();
                    return r.width>0&&r.height>0&&effectiveOpacity(el)>.05;
                  });
                  const visualBoxes=visualEls.map(el=>{const r=el.getBoundingClientRect();return {tag:el.tagName.toLowerCase(),overlapEligible:el.hasAttribute('data-brand-motion')||el.hasAttribute('data-brand-node')||el.hasAttribute('data-qa-bounds'),x:(r.left-rr.left)*sx,y:(r.top-rr.top)*sy,right:(r.right-rr.left)*sx,bottom:(r.bottom-rr.top)*sy,width:r.width*sx,height:r.height*sy};});
                  const violations=[];
                  for(const b of boxes){
                    if(b.x<args.safe.left||b.y<args.safe.top||b.right>args.width-args.safe.right||b.bottom>args.height-args.safe.bottom)
                      violations.push({type:'safe_area',text:b.text,box:b});
                    if(/[\u0600-\u06ff]/.test(b.text)&&b.direction!=='rtl') violations.push({type:'arabic_direction',text:b.text,direction:b.direction});
                    if(b.textWidth<=0) violations.push({type:'unmeasurable_text',text:b.text});
                  }
                  for(const b of visualBoxes) if(b.x<0||b.y<0||b.right>args.width||b.bottom>args.height) violations.push({type:'visual_element_outside_canvas',box:b});
                  const overlaps=[];
                  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
                    const a=boxes[i],b=boxes[j],w=Math.max(0,Math.min(a.right,b.right)-Math.max(a.x,b.x));
                    const h=Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)),area=w*h,base=Math.min(a.width*a.height,b.width*b.height);
                    if(base>0&&area/base>.25&&a.opacity>.85&&b.opacity>.85) overlaps.push({a:a.text,b:b.text,ratio:Number((area/base).toFixed(3)),opacityA:Number(a.opacity.toFixed(2)),opacityB:Number(b.opacity.toFixed(2))});
                  }
                  for(const a of boxes)for(const b of visualBoxes.filter(v=>v.overlapEligible)){
                    const w=Math.max(0,Math.min(a.right,b.right)-Math.max(a.x,b.x)),h=Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y));
                    const area=w*h,base=Math.min(a.width*a.height,b.width*b.height);
                    if(base>0&&area/base>.75&&a.opacity>.85) overlaps.push({a:a.text,b:'visual:'+b.tag,ratio:Number((area/base).toFixed(3)),opacityA:Number(a.opacity.toFixed(2))});
                  }
                  return {width:args.width,height:args.height,cairoReady:document.fonts.check('32px Cairo'),
                    textCount:boxes.length,arabicCount:arabic.length,visualElementCount:visualBoxes.length,
                    boxes,visualBoxes,violations,overlaps};
                }""",{"selector":preview_selector,"width":width,"height":height,"safe":safe})
                audit["frame"]=frame_number
                for overlap in audit.get("overlaps",[]): overlap["frame"]=frame_number
                audit["status"]="PASS" if audit.get("cairoReady") and audit.get("textCount",0)>0 and not audit.get("violations") and not audit.get("overlaps") else "FAIL"
                report["frameAudits"].append(audit)
                try: page.locator(preview_selector).screenshot(path=str(out.parent/f"chromium-composition-frame-{frame_number:05d}.png"),timeout=10000)
                except Exception: pass
            browser.close()
        all_pass=bool(report["frameAudits"]) and all(a["status"]=="PASS" for a in report["frameAudits"])
        report["checks"]=[
            {"name":"selected_real_composition_component_loaded","status":"PASS","details":{"composition":composition,"entryPoint":selected["entryPoint"],"timeline":selected["timeline"],"player":True}},
            {"name":"cairo_loaded_in_actual_composition","status":"PASS" if font_diagnostics.get("check") and all(a.get("cairoReady") for a in report["frameAudits"]) else "FAIL","details":font_diagnostics},
            {"name":"actual_scene_dom_rtl_safe_area_and_overlap","status":"PASS" if all_pass else "FAIL",
             "details":{"audited_frames":len(frames),"arabic_text_nodes":sum(a.get("arabicCount",0) for a in report["frameAudits"]),
               "text_nodes":sum(a.get("textCount",0) for a in report["frameAudits"]),
               "visual_elements":sum(a.get("visualElementCount",0) for a in report["frameAudits"]),
               "violations":[v for a in report["frameAudits"] for v in a.get("violations",[])][:30],
               "overlaps":[v for a in report["frameAudits"] for v in a.get("overlaps",[])][:30]}}
        ]
        report["fontDiagnostics"]=font_diagnostics
        report["browserEvents"]=browser_events[:50]
        report["status"]="PASS" if all(c["status"]=="PASS" for c in report["checks"]) else "FAIL"
    except Exception as exc:
        report["checks"].append({"name":"actual_composition_browser_audit","status":"FAIL","error":str(exc),"serverLog":str(server_log)})
        report["browserEvents"]=browser_events[:50] if "browser_events" in locals() else []
        report["status"]="FAIL"
    finally:
        if server.poll() is None:
            server.terminate()
            try: server.wait(timeout=10)
            except subprocess.TimeoutExpired: server.kill()
    out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(report,ensure_ascii=False,indent=2))
    if report["status"]!="PASS": sys.exit(1)

if __name__=="__main__": main()
