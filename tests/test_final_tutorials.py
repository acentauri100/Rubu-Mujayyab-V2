"""Offline/HTTP smoke tests for the V3 Final pages.
Run with playwright and Chromium, e.g. CHROMIUM_PATH=/path/chromium python tests/test_final_tutorials.py.
"""
from pathlib import Path
from html.parser import HTMLParser
import threading,http.server,functools,json,subprocess,os,csv,urllib.request,hashlib
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
class QuietServer(http.server.ThreadingHTTPServer):
 def handle_error(self,request,client_address):
  # Browsers cancel in-flight MP4 requests when seeking/navigating.
  import sys
  if isinstance(sys.exc_info()[1],(ConnectionResetError,BrokenPipeError)):return
  super().handle_error(request,client_address)
server=QuietServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
topics={'arah-kiblat':(298,20),'waktu-salat':(288,18),'rashdul-kiblat':(235,15),'awal-bulan':(221,14),'gerhana':(245,15)}
results=[]
with sync_playwright() as pw:
 opts=dict(args=['--no-sandbox','--single-process','--disable-gpu'],headless=True)
 if os.getenv('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
 browser=pw.chromium.launch(**opts)
 page=browser.new_page(viewport={'width':1280,'height':900})
 errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
 page.goto(base,wait_until='domcontentloaded')
 assert page.title().startswith('Rubu’ Mujayyab Studio V3 Final')
 page.locator('[data-module="prayer"]').click()
 assert page.locator('[data-module="prayer"]').get_attribute('class')=='active'
 page.locator('.header-tutorial').click()
 page.wait_for_url('**/tutorials/index.html')
 assert page.locator('.card').count()==5 and page.locator('.card').filter(has_text='Narasi tersedia').count()==5
 if os.getenv('PREVIEW_DIR'):
  dest=Path(os.environ['PREVIEW_DIR']);dest.mkdir(parents=True,exist_ok=True);page.screenshot(path=str(dest/'hub.png'),full_page=True)
 links=page.locator('.card').evaluate_all('(els)=>els.map(e=>e.href)')
 for link in links:
  slug=Path(link).stem
  assert slug in topics
  seconds,n=topics[slug]
  page.goto(link,wait_until='domcontentloaded')
  video=page.locator('video')
  page.wait_for_function("document.querySelector('video').readyState>=1 || document.querySelector('video').error",timeout=20000)
  dur=video.evaluate('v=>v.duration');error=video.evaluate('v=>v.error?.message || null')
  assert abs(dur-seconds)<.1 and not error, (link,dur,error)
  file=(root/'tutorials'/video.locator('source').get_attribute('src')).resolve()
  j=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_chapters','-of','json',str(file)]))
  audios=[x for x in j['streams'] if x['codec_type']=='audio'];assert len(audios)==1 and audios[0]['codec_name']=='aac'
  assert len(j['chapters'])==n
  assert page.locator('.scene-button').count()==n
  for href in page.locator('a[href^="media/"]').evaluate_all('(els)=>els.map(a=>a.getAttribute("href"))'):
   p=(root/'tutorials'/href);assert p.is_file(),href
   if p.suffix=='.pdf':
    with urllib.request.urlopen(base+'tutorials/'+href) as f:assert f.status==200 and f.read(4)==b'%PDF'
  # Test actual playback of a later segment, not just metadata.
  page.locator('.scene-panel summary').click()
  target=page.locator('.scene-button').nth(1)
  time=float(target.get_attribute('data-seek'))
  target.click()
  page.wait_for_function('t=>{let v=document.querySelector("video");return v.currentTime>=t && v.currentTime<t+4 && !v.paused && !v.seeking && v.readyState>=2}',arg=time,timeout=25000)
  page.wait_for_function('t=>document.querySelector("video").currentTime>t+.1',arg=time,timeout=10000)
  page.wait_for_function('t=>[...document.querySelectorAll(".scene-button")].some(b=>Number(b.dataset.seek)===t && b.getAttribute("aria-current")==="step")',arg=time,timeout=10000)
  video.evaluate('v=>v.pause()')
  if slug=='waktu-salat' and os.getenv('PREVIEW_DIR'):page.screenshot(path=str(dest/'topic.png'),full_page=True)
  results.append([slug,seconds,n,'AAC','PASS: metadata, play/seek, PDF, links'])
 page.set_viewport_size({'width':390,'height':844})
 for link in [base+'tutorials/index.html',*links]:
  page.goto(link,wait_until='domcontentloaded')
  if page.locator('.scene-panel summary').count():page.locator('.scene-panel summary').click()
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'),link
  if 'awal-bulan' in link and os.getenv('PREVIEW_DIR'):page.screenshot(path=str(dest/'mobile.png'),full_page=True)
 page.goto(base,wait_until='domcontentloaded')
 page.locator('[data-module="qibla"]').click();assert page.locator('[data-module="qibla"]').get_attribute('class')=='active'
 assert not errors,errors
 browser.close()
server.shutdown()
print('PASS: navigation, playback and chapter seek for all 5 videos, PDF routes, 390px layouts, Studio modules, no JS errors.')
for r in results:print(r)
with open(root/'VALIDATION_MEDIA_V3_FINAL.csv','w',encoding='utf8',newline='') as f:
 w=csv.writer(f);w.writerow(['topic','duration_sec','scenes','audio_codec','status']);w.writerows(results)
