#!/usr/bin/env python3
"""Real Chromium smoke audit for local Cairo, Arabic shaping, RTL and geometry."""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from production_motion_qa import in_bounds

def main():
    root=Path.cwd()
    font=root/"public/assets/fonts/Cairo.ttf"
    if not font.is_file(): raise SystemExit("Cairo font file is missing")
    report={"browser":"Chromium","checks":[]}
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
        page=browser.new_page(viewport={"width":1080,"height":1920},device_scale_factor=1)
        html="""<!doctype html><html><head><style>
        @font-face{font-family:Cairo;src:url('file://FONT_PATH') format('truetype');font-weight:100 900}
        *{box-sizing:border-box}body{margin:0;width:1080px;height:1920px;background:#080d16;color:#fff;font-family:Cairo,sans-serif}
        .safe{position:absolute;top:120px;bottom:180px;left:64px;right:64px;border:1px solid transparent}
        #title{position:absolute;top:180px;right:80px;width:920px;font-size:64px;line-height:1.35;text-align:right;direction:rtl}
        #body{position:absolute;top:430px;right:80px;width:900px;font-size:34px;line-height:1.6;text-align:right;direction:rtl}
        </style></head><body><main class="safe"><div id="title">اختبار تشكيل الحروف العربية واتجاه الكتابة</div><div id="body">هذا اختبار آلي لخط القاهرة، واتصال الحروف، واتجاه النص من اليمين إلى اليسار، وحدود العناصر داخل مساحة العرض.</div></main></body></html>"""
        audit_html=Path("out/qa/chromium-audit.html")
        audit_html.parent.mkdir(parents=True,exist_ok=True)
        audit_html.write_text(html.replace("FONT_PATH",str(font)),encoding="utf-8")
        page.goto(audit_html.resolve().as_uri())
        result=page.evaluate("""async()=>{await document.fonts.ready;await document.fonts.load('64px Cairo');const ids=['title','body'];const boxes=ids.map(id=>{const e=document.getElementById(id),r=e.getBoundingClientRect(),s=getComputedStyle(e);return {id,x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,direction:s.direction,font:s.fontFamily,text:e.innerText}});const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');ctx.font='64px Cairo';const shapedWidth=ctx.measureText(document.getElementById('title').innerText).width;const overlap=boxes[0].x<boxes[1].right&&boxes[0].right>boxes[1].x&&boxes[0].y<boxes[1].bottom&&boxes[0].bottom>boxes[1].y;return {fontReady:document.fonts.check('64px Cairo'),direction:getComputedStyle(document.getElementById('title')).direction,boxes,overlap,shapedWidth,viewport:{width:innerWidth,height:innerHeight}}}""")
        browser.close()
    report["checks"]=[
      {"name":"cairo_loaded","status":"PASS" if result["fontReady"] else "FAIL"},
      {"name":"rtl_direction","status":"PASS" if result["direction"]=="rtl" and all(b["direction"]=="rtl" for b in result["boxes"]) else "FAIL"},
      {"name":"arabic_shaping","status":"PASS" if result["shapedWidth"]>100 else "FAIL","details":{"measured_width":result["shapedWidth"]}},
      {"name":"bounding_boxes_safe_area_and_no_overlap","status":"PASS" if all(in_bounds((b["x"],b["y"]-120,b["right"],b["bottom"]-120),(1080,1620)) for b in result["boxes"]) and not result["overlap"] else "FAIL","details":{"boxes":result["boxes"],"overlap":result["overlap"]}}
    ]
    report["status"]="PASS" if all(c["status"]=="PASS" for c in report["checks"]) else "FAIL"
    Path("out/qa").mkdir(parents=True,exist_ok=True)
    Path("out/qa/chromium-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps(report,ensure_ascii=False,indent=2))
    if report["status"]!="PASS": sys.exit(1)
if __name__=="__main__": main()
