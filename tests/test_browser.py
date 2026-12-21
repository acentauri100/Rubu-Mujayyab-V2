from playwright.sync_api import sync_playwright
import pathlib,json,os,tempfile
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--single-process','--disable-gpu'],timeout=10000)
 page=b.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri(),timeout=15000)
 page.locator('#resultValue').wait_for()
 assert '30,000' in page.locator('#resultValue').inner_text(),page.locator('#resultNote').inner_text()
 page.screenshot(path=str(pathlib.Path(tempfile.gettempdir())/'rubu_desktop.png'),animations='disabled')
 page.locator('[data-module="prayer"]').click()
 assert '05:19:45' in page.locator('#eventTable').inner_text()
 page.locator('[data-module="hilal"]').click();page.locator('#exampleHilal').click();assert '1°28′' in page.locator('#resultValue').inner_text()
 page.locator('[data-module="eclipse"]').click();page.locator('#exampleSolar').click();assert 'Total' in page.locator('#resultValue').inner_text()
 page.locator('[data-module="qibla"]').click();assert not page.locator('#moduleCSV').is_disabled()
 page.locator('#preset').select_option('300');assert 'R grid 300 mm' in page.locator('#designStatus').inner_text()
 page.locator('#palette').select_option('navy');assert '#102a43' in page.locator('#preview').inner_html()
 with page.expect_download() as d:page.locator('#frontSVG').click()
 assert d.value.suggested_filename=='Rubu_front_R300.svg'
 assert not errors,errors
 # Emulate narrow mobile viewport.
 page.set_viewport_size({'width':390,'height':844})
 page.locator('[data-module="basic"]').click();page.locator('#resetDesign').click();page.locator('#calculate').click()
 page.screenshot(path=str(pathlib.Path(tempfile.gettempdir())/'rubu_mobile.png'),animations='disabled')
 metrics=page.evaluate('({w:innerWidth,scroll:document.documentElement.scrollWidth})')
 print('PASS chromium desktop + mobile viewport, tab, example, SVG, color, preset, no JS errors:',metrics)
 b.close()
