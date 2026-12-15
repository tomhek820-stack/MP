#!/usr/bin/env python3
"""Playwright audit of the selected, real Remotion Composition in Chromium Studio."""
from __future__ import annotations
import argparse, json, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from event_contact_sheet import extract_event_markers

ROOT_SELECTORS = ["[data-remotion-container]", "[data-remotion-root]", "[data-testid='remotion-preview']", "[data-mp-qa-root]"]

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--video", required=True)
    parser.add_argument("--contracts", default="qa/composition-contracts.json")
    parser.add_argument("--out", default="out/qa/chromium-report.json")
    parser.add_argument("--port", type=int, default=3333)
    args = parser.parse_args()
    out = Path(args.out); out.parent.mkdir(parents=True, exist_ok=True)
    config = json.loads(Path(args.contracts).read_text(encoding="utf-8"))
    if args.video not in config["compositions"]:
        raise SystemExit(f"Unknown selected render project: {args.video}")
    selected = config["compositions"][args.video]
    composition, entry = selected["composition"], selected["entryPoint"]
    timeline = extract_event_markers(selected["timeline"], metadata_path=selected.get("metadata"),
        default_transition_frames=config.get("defaultTransitionFrames", 18))
    wanted = {"scene_start", "scene_midpoint", "pre_transition", "post_transition", "brand_reveal_complete"}
    markers = [m for m in timeline["markers"] if m["kind"] in wanted]
    frames = sorted({m["frame"] for m in markers})
    if not frames:
        raise SystemExit("Selected composition contract produced no scene/event frames")

    width, height = (1920, 1080) if composition in ("MPLuxuryAd", "MPMotionAll60") else (1080, 1920)
    safe = (config["landscapeSafeArea"] if width > height else config["portraitSafeArea"])
    studio_log = out.parent / "remotion-studio.log"
    with studio_log.open("w", encoding="utf-8") as log:
        studio = subprocess.Popen(["npx", "remotion", "studio", entry, f"--port={args.port}", "--no-open", "--log=error"],
            stdout=log, stderr=subprocess.STDOUT)
    report = {"browser":"Chromium", "selectedVideo":args.video, "composition":composition,
        "entryPoint":entry, "timelineSource":selected["timeline"], "fps":timeline["fps"],
        "durationInFrames":timeline["totalFrames"], "sampleFrames":frames, "frameAudits":[], "checks":[]}
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True, args=["--no-sandbox"])
            page = browser.new_page(viewport={"width":1600,"height":1200}, device_scale_factor=1)
            browser_events = []
            page.on("console", lambda msg: browser_events.append({"type":"console","level":msg.type,"text":msg.text[:500]}))
            page.on("pageerror", lambda exc: browser_events.append({"type":"pageerror","text":str(exc)[:1000]}))
            page.on("requestfailed", lambda req: browser_events.append({"type":"requestfailed","url":req.url[:500],"error":req.failure}))
            page.on("response", lambda res: browser_events.append({"type":"http_error","status":res.status,"url":res.url[:500]}) if res.status>=400 else None)
            url = f"http://127.0.0.1:{args.port}/{composition}"
            last_error = None
            for _ in range(90):
                if studio.poll() is not None:
                    raise RuntimeError(f"Remotion Studio exited early; see {studio_log}")
                try:
                    page.goto(url, wait_until="domcontentloaded", timeout=10000)
                    break
                except Exception as exc:
                    last_error = exc
                    time.sleep(2)
            else:
                raise RuntimeError(f"Remotion Studio did not become ready: {last_error}; see {studio_log}")
            page.wait_for_timeout(4000)

            def locate_preview():
                diagnostics=[]
                for candidate in page.frames:
                    try:
                        info = candidate.evaluate("""(args) => {
                          for (const selector of args.selectors) {
                            const root=document.querySelector(selector);
                            if (!root) continue;
                            const r=root.getBoundingClientRect();
                            if (r.width>100 && r.height>100) return {selector,width:r.width,height:r.height};
                          }
                          const ratio=args.width/args.height;
                          const candidates=[...document.querySelectorAll('div')].map(el=>{
                            const r=el.getBoundingClientRect(),text=(el.innerText||el.textContent||'').trim();
                            return {el,r,text,delta:Math.abs(r.width/r.height-ratio)};
                          }).filter(x=>x.r.width>220&&x.r.height>220&&x.delta<.10&&x.text.length>0)
                            .sort((a,b)=>a.delta-b.delta || b.r.width*b.r.height-a.r.width*a.r.height);
                          if(candidates.length){
                            const item=candidates[0];item.el.setAttribute('data-mp-qa-root','true');
                            return {selector:'[data-mp-qa-root]',width:item.r.width,height:item.r.height,matchedAspectRatio:true,text:item.text.slice(0,120)};
                          }
                          return {diagnostic:{url:location.href,title:document.title,body:(document.body?.innerText||'').slice(0,900),
                            remotionNodes:document.querySelectorAll('[data-remotion-container],[data-remotion-root]').length,
                            largeDivs:[...document.querySelectorAll('div')].map(el=>{const r=el.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),text:(el.innerText||'').slice(0,60)}}).filter(x=>x.w>250&&x.h>250).slice(0,8)}};
                        }""", {"selectors":ROOT_SELECTORS,"width":width,"height":height})
                        if info and info.get("selector"):
                            return candidate, info
                        if info and info.get("diagnostic"): diagnostics.append(info["diagnostic"])
                    except Exception as exc:
                        diagnostics.append({"frame":candidate.url,"error":str(exc)})
                raise RuntimeError("Actual Remotion composition DOM container was not found. Diagnostics: "+json.dumps(diagnostics,ensure_ascii=False)[:5000])

            preview = None; preview_info = None; preview_error = None
            for route in (url, f"http://127.0.0.1:{args.port}/?composition={composition}", f"http://127.0.0.1:{args.port}/"):
                page.goto(route,wait_until="domcontentloaded",timeout=30000)
                for _ in range(30):
                    try:
                        preview, preview_info = locate_preview()
                        break
                    except Exception as exc:
                        preview_error = exc
                        page.wait_for_timeout(1000)
                if preview is not None: break
            if preview is None:
                page.screenshot(path=str(out.parent/"remotion-studio-diagnostic.png"),full_page=True)
                studio_details=studio_log.read_text(encoding="utf-8",errors="replace")[-3000:] if studio_log.exists() else ""
                dom=page.evaluate("() => document.documentElement.outerHTML.slice(0,5000)")
                frame_urls=[f.url for f in page.frames]
                raise RuntimeError(f"Selected Composition did not mount in Chromium: {preview_error}; studio={studio_details}; frames={frame_urls}; dom={dom}; browserEvents={browser_events[:30]}")

            control_frame = None
            control_info = None
            for candidate in page.frames:
                try:
                    controls = candidate.evaluate("""(total) => [...document.querySelectorAll('input[type=range],[role=slider]')]
                      .map(e=>({min:Number(e.min||e.getAttribute('aria-valuemin')||0),max:Number(e.max||e.getAttribute('aria-valuemax')||0)}))
                      .filter(x=>x.min<=0&&x.max>=total-1)""", timeline["totalFrames"])
                    if controls:
                        control_frame = candidate
                        control_info = controls[0]
                        break
                except Exception:
                    pass
            if control_frame is None:
                raise RuntimeError(f"Remotion Studio timeline seek control not found for {composition} ({timeline['totalFrames']} frames)")
            
            def audit_frame(frame_number: int):
                seek = control_frame.evaluate("""(args) => {
                  const controls=[...document.querySelectorAll('input[type=range],[role=slider]')];
                  const usable=controls.map(e=>({e,min:Number(e.min||e.getAttribute('aria-valuemin')||0),max:Number(e.max||e.getAttribute('aria-valuemax')||0)}))
                    .filter(x=>x.min<=0&&x.max>=args.total-1).sort((a,b)=>b.max-a.max)[0];
                  if(!usable) return {ok:false,controls:controls.map(e=>({tag:e.tagName,min:e.min||e.getAttribute('aria-valuemin'),max:e.max||e.getAttribute('aria-valuemax'),label:e.getAttribute('aria-label')}))};
                  const e=usable.e;
                  if(e instanceof HTMLInputElement){
                    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
                    setter.call(e,String(args.frame));
                    e.dispatchEvent(new Event('input',{bubbles:true}));
                    e.dispatchEvent(new Event('change',{bubbles:true}));
                  } else {
                    e.focus();
                    e.dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}));
                    for(let i=0;i<args.frame;i++) e.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
                  }
                  return {ok:true,value:e.value||e.getAttribute('aria-valuenow'),max:usable.max};
                }""", {"frame":frame_number,"total":timeline["totalFrames"]})
                if not seek["ok"]:
                    raise RuntimeError(f"Cannot seek actual composition to frame {frame_number}; timeline controls={seek['controls']}")
                if seek.get("value") is not None and int(float(seek["value"])) != frame_number:
                    raise RuntimeError(f"Studio playhead did not seek to exact frame {frame_number}; received {seek['value']}")
                preview.evaluate("async () => { await document.fonts.ready; return true; }")
                page.wait_for_timeout(150)
                result = preview.evaluate("""(args) => {
                  let root=null;
                  for(const selector of args.selectors){root=document.querySelector(selector);if(root)break;}
                  if(!root) return {error:'composition root disappeared'};
                  const rr=root.getBoundingClientRect(), sx=args.width/rr.width, sy=args.height/rr.height;
                  const elements=[...root.querySelectorAll('text,div,span,p,h1,h2,h3')].filter(el=>{
                    const text=(el.innerText||el.textContent||'').trim(),r=el.getBoundingClientRect(),s=getComputedStyle(el);
                    const leaf=el.tagName.toLowerCase()==='text'||el.children.length===0;
                    return leaf&&text&&r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>.05;
                  });
                  const boxes=elements.map(el=>{
                    const r=el.getBoundingClientRect(),text=(el.innerText||el.textContent||'').trim(),s=getComputedStyle(el);
                    const range=document.createRange();range.selectNodeContents(el);const tr=range.getBoundingClientRect();
                    return {tag:el.tagName.toLowerCase(),text:text.slice(0,100),x:(r.left-rr.left)*sx,y:(r.top-rr.top)*sy,
                      right:(r.right-rr.left)*sx,bottom:(r.bottom-rr.top)*sy,width:r.width*sx,height:r.height*sy,
                      direction:s.direction,font:s.fontFamily,textWidth:tr.width*sx};
                  });
                  const arabic=boxes.filter(b=>/[\u0600-\u06ff]/.test(b.text));
                  const visualEls=[...root.querySelectorAll('img,video,canvas,[data-brand-motion],[data-brand-node],[data-qa-bounds]')].filter(el=>{
                    const r=el.getBoundingClientRect(),s=getComputedStyle(el);
                    return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>.05;
                  });
                  const visualBoxes=visualEls.map(el=>{const r=el.getBoundingClientRect();return {tag:el.tagName.toLowerCase(),x:(r.left-rr.left)*sx,y:(r.top-rr.top)*sy,right:(r.right-rr.left)*sx,bottom:(r.bottom-rr.top)*sy,width:r.width*sx,height:r.height*sy};});
                  const violations=[];
                  for(const b of boxes){
                    if(b.x<args.safe.left||b.y<args.safe.top||b.right>args.width-args.safe.right||b.bottom>args.height-args.safe.bottom)
                      violations.push({type:'safe_area',text:b.text,box:b});
                    if(/[\u0600-\u06ff]/.test(b.text)&&b.direction!=='rtl')
                      violations.push({type:'arabic_direction',text:b.text,direction:b.direction});
                    if(b.textWidth<=0) violations.push({type:'unmeasurable_text',text:b.text});
                  }
                  for(const b of visualBoxes) if(b.x<0||b.y<0||b.right>args.width||b.bottom>args.height) violations.push({type:'visual_element_outside_canvas',box:b});
                  const overlaps=[];
                  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
                    const a=boxes[i],b=boxes[j],w=Math.max(0,Math.min(a.right,b.right)-Math.max(a.x,b.x));
                    const h=Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)),area=w*h,base=Math.min(a.width*a.height,b.width*b.height);
                    if(base>0&&area/base>.25) overlaps.push({a:a.text,b:b.text,ratio:Number((area/base).toFixed(3))});
                  }
                  for(const a of boxes)for(const b of visualBoxes){
                    const w=Math.max(0,Math.min(a.right,b.right)-Math.max(a.x,b.x)),h=Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y));
                    const area=w*h,base=Math.min(a.width*a.height,b.width*b.height);
                    if(base>0&&area/base>.75) overlaps.push({a:a.text,b:'visual:'+b.tag,ratio:Number((area/base).toFixed(3))});
                  }
                  return {width:args.width,height:args.height,cairoReady:document.fonts.check('32px Cairo'),
                    textCount:boxes.length,arabicCount:arabic.length,visualElementCount:visualBoxes.length,boxes,visualBoxes,violations,overlaps};
                }""", {"selectors":ROOT_SELECTORS,"width":width,"height":height,"safe":safe})
                result["frame"] = frame_number
                result["status"] = "PASS" if result.get("cairoReady") and result.get("textCount",0)>0 and not result.get("violations") and not result.get("overlaps") else "FAIL"
                try:
                    preview.locator(preview_info["selector"]).screenshot(path=str(out.parent/f"chromium-composition-frame-{frame_number:05d}.png"), timeout=10000)
                except Exception:
                    pass
                return result

            for frame_number in frames:
                report["frameAudits"].append(audit_frame(frame_number))
            browser.close()

        all_pass = bool(report["frameAudits"]) and all(a["status"]=="PASS" for a in report["frameAudits"])
        report["checks"] = [
            {"name":"selected_composition_loaded","status":"PASS","details":{"composition":composition,"entryPoint":entry,"timeline":selected["timeline"],"previewBox":preview_info}},
            {"name":"cairo_loaded_in_actual_composition","status":"PASS" if all(a.get("cairoReady") for a in report["frameAudits"]) else "FAIL"},
            {"name":"actual_scene_dom_rtl_safe_area_and_overlap","status":"PASS" if all_pass else "FAIL",
             "details":{"audited_frames":len(frames),"arabic_text_nodes":sum(a.get("arabicCount",0) for a in report["frameAudits"]),
               "text_nodes":sum(a.get("textCount",0) for a in report["frameAudits"]),
               "violations":[v for a in report["frameAudits"] for v in a.get("violations",[])][:30],
               "overlaps":[v for a in report["frameAudits"] for v in a.get("overlaps",[])][:30]}}
        ]
        report["status"] = "PASS" if all(c["status"]=="PASS" for c in report["checks"]) else "FAIL"
    except Exception as exc:
        report["checks"].append({"name":"actual_composition_browser_audit","status":"FAIL","error":str(exc),"studioLog":str(studio_log)})
        report["status"] = "FAIL"
    finally:
        if studio.poll() is None:
            studio.terminate()
            try: studio.wait(timeout=10)
            except subprocess.TimeoutExpired: studio.kill()
    out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(report,ensure_ascii=False,indent=2))
    if report["status"]!="PASS": sys.exit(1)

if __name__ == "__main__":
    main()
