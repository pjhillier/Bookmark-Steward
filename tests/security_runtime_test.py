"""Chromium rendering test for the deny-by-default policy via meta CSP.
Full extension-context and native IndexedDB verification require a real profile.
Frame-ancestors is not supported in meta CSP, and is not tested here."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
ROOT=Path(__file__).resolve().parents[1]/'extension'
policy=json.loads((ROOT/'manifest.json').read_text())['content_security_policy']['extension_pages'].replace("frame-ancestors 'none';",'')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']); c=b.new_context(); page=c.new_page(); external=[]
 page.route('**/*',lambda r:(external.append(r.request.url),r.abort()))
 page.set_content(f'''<html><head><meta http-equiv="Content-Security-Policy" content="{policy}"></head><body><div id="output"></div><script>window.inlineRan=true</script><img src="https://example.invalid/test.png"></body></html>''')
 assert not page.evaluate('!!window.inlineRan');assert page.evaluate("async()=>{try{await fetch('https://example.invalid/test');return false}catch{return true}}")
 assert not external,external
 print('PASS meta CSP in Chromium renderer blocks inline script, external image and fetch; not native extension enforcement')
 c.close();b.close()
