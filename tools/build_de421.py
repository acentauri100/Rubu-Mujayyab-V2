"""Generate apparent geocentric equinox-of-date xyz (km) and GAST data from JPL DE421.
Requirements: numpy, skyfield, jplephem. Provide local DE421 BSP, no network needed.
Usage python build_de421.py /path/de421.bsp src/ephemeris.js
"""
import sys,datetime as dt,json,base64,hashlib
from pathlib import Path
import numpy as np
from skyfield.api import load, load_file
kernel=Path(sys.argv[1]); output=Path(sys.argv[2])
e=load_file(str(kernel)); ts=load.timescale(builtin=True)
start=dt.datetime(1999,12,29,tzinfo=dt.timezone.utc); end=dt.datetime(2051,1,4,tzinfo=dt.timezone.utc)
step=6*3600;n=int((end-start).total_seconds()/step)+1
data=np.empty((n,7),dtype='<f8')
for i in range(0,n,2048):
 idx=np.arange(i,min(n,i+2048));utc=[start+dt.timedelta(seconds=int(j)*step) for j in idx]
 t=ts.from_datetimes(utc); earth=e['earth'].at(t)
 for j,name in [(0,'sun'),(3,'moon')]:
  ra,dec,dist=earth.observe(e[name]).apparent().radec(epoch='date')
  a=ra.radians;b=dec.radians;d=dist.km
  data[idx,j:j+3]=np.array([d*np.cos(b)*np.cos(a),d*np.cos(b)*np.sin(a),d*np.sin(b)]).T
 data[idx,6]=t.gast*15
 if i%8192==0: print(i,'of',n,flush=True)
meta={'source':'JPL DE421 via Skyfield, geosentris apparent RA/Dec ekuator dan ekuinoks tanggal, jarak km; GAST °','kernel_sha256':hashlib.sha256(kernel.read_bytes()).hexdigest(),'start_ms':int(start.timestamp()*1000),'step_ms':step*1000,'count':n,'years':'2000–2050','frame':'apparent true equator/equinox of date','columns':['Sun X km','Sun Y km','Sun Z km','Moon X km','Moon Y km','Moon Z km','GAST deg'],'sampling':'6 h UTC; Catmull-Rom cubic, GAST unwrapped','precision':'float64 little-endian','note':'positions are precomputed from kernel, not native BSP browser'}
output.write_text('globalThis.EPH_META='+json.dumps(meta,ensure_ascii=False)+';\nglobalThis.EPH_B64="'+base64.b64encode(data.tobytes()).decode()+'";\n',encoding='utf-8')
print('DONE',output,output.stat().st_size,meta['kernel_sha256'],flush=True)
