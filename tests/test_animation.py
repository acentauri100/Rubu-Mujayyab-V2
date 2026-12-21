from playwright.sync_api import sync_playwright
from pathlib import Path
import os, math
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--single-process','--disable-gpu'],timeout=10000)
 page=b.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((Path(__file__).resolve().parent.parent/'index.html').as_uri())
 page.locator('#exampleBtn').click()
 assert '1 dari' in page.locator('#lessonProgress').inner_text()
 # actual movement interpolation from 30 to 60 on a selected step
 page.locator('#lessonSpeed').select_option('.65')
 page.locator('[data-step="4"] button').click()
 page.wait_for_timeout(250)
 mid=float(page.locator('#angle').input_value());assert 30<mid<60,mid
 page.wait_for_timeout(650)
 a=float(page.locator('#angle').input_value());m=float(page.locator('#muri').input_value())
 assert abs(a-60)<.011 and abs(m-30)<.011,(a,m)
 assert '25,981' in page.locator('#lessonRead').inner_text()
 assert 'SIM_PROJECTION' in page.locator('#preview').inner_html()
 page.locator('#lessonCard').scroll_into_view_if_needed();page.screenshot(path='/tmp/rubu2-step-desktop.png')
 page.locator('#prevStep').click();page.wait_for_timeout(750);assert 'pindahkan penanda' in page.locator('#lessonTitle').inner_text()
 page.locator('#nextStep').click();page.wait_for_timeout(750);assert 'faktor 2' in page.locator('#lessonTitle').inner_text()
 page.locator('#restartStep').click();page.locator('#playSteps').click();page.wait_for_timeout(8000)
 assert '1 dari' not in page.locator('#lessonProgress').inner_text()
 page.locator('#playSteps').click();before=page.locator('#lessonProgress').inner_text();page.wait_for_timeout(2500);assert page.locator('#lessonProgress').inner_text()==before
 page.locator('[data-module="qibla"]').click();page.locator('#exampleBtn').click()
 assert page.locator('#resultValue').inner_text().startswith('294°30′')
 page.locator('[data-step="12"] button').click();page.wait_for_timeout(750)
 a=float(page.locator('#angle').input_value());assert 65.49<a<65.51,a
 assert 'utara menuju barat' in page.locator('#lessonRead').inner_text()
 page.locator('[data-module="prayer"]').click();page.locator('#exampleBtn').click()
 for name in ['Subuh','Terbit','Zuhur','Asar','Maghrib','Isya']:
  page.locator('#lessonEvent').select_option(name);assert name.upper() in page.locator('#resultTitle').inner_text().upper(),page.locator('#resultTitle').inner_text()
 page.locator('#lessonEvent').select_option('Subuh');assert '03:56' in page.locator('#resultValue').inner_text()
 page.locator('#lessonEvent').select_option('Asar');assert '15:05' in page.locator('#resultValue').inner_text()
 page.locator('[data-module="rashdul"]').click();page.locator('#exampleBtn').click();assert '10:16' in page.locator('#resultValue').inner_text()
 page.locator('[data-module="hilal"]').click();page.locator('#exampleBtn').click();assert '1°28′' in page.locator('#resultValue').inner_text()
 page.locator('[data-module="eclipse"]').click();page.locator('#exampleBtn').click();assert 'Total' in page.locator('#resultValue').inner_text()
 page.locator('#exampleLunar').click();assert 'Total' in page.locator('#resultValue').inner_text()
 page.locator('[data-module="basic"]').click();page.locator('#exampleBtn').click();page.locator('[data-step="4"] button').click();page.wait_for_timeout(750)
 page.set_viewport_size({'width':390,'height':844})
 page.locator('#lessonCard').evaluate('(el)=>el.scrollIntoView({block:"start"})');page.wait_for_timeout(250)
 page.screenshot(path='/tmp/rubu2-step-mobile.png')
 assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
 # downloads preserve clean print geometry
 with page.expect_download() as dd:page.locator('#frontSVG').click()
 assert 'R240' in dd.value.suggested_filename
 data=Path(dd.value.path()).read_text();assert 'SIM_LAYER' not in data and 'SUMBU X' in data
 assert not errors,errors
 print('PASS: actual animated interpolation + reading, prev/next/restart, autoplay and pause, 6 module examples, 6 selected prayer events, mobile width 390, clean SVG export.')
 b.close()
