"""Reference root search directly in Skyfield DE421. Same fixed criteria, not official schedules."""
import json,csv,sys,datetime as dt
import numpy as np
from pathlib import Path
from skyfield.api import load_file,load,wgs84
from scipy.optimize import brentq,minimize_scalar
root=Path(__file__).parent
data=json.loads((root/'events.json').read_text())
e=load_file(sys.argv[1]);ts=load.timescale(builtin=True)
def tm(ms):return ts.from_datetime(dt.datetime.fromtimestamp(ms/1000,dt.timezone.utc))
rows=[]
for r in data:
 p=r['p']; ob=e['earth']+wgs84.latlon(p['lat'],p['lon'],elevation_m=p['elev'])
 def alt(t):return ob.at(tm(t)).observe(e['sun']).apparent().altaz()[0].degrees
 def ha(t):
  t=tm(t);ra,d,_=e['earth'].at(t).observe(e['sun']).apparent().radec(epoch='date')
  return abs((t.gast*15+p['lon']-ra.degrees+180)%360-180)
 def dec(t):return e['earth'].at(tm(t)).observe(e['sun']).apparent().radec(epoch='date')[1].degrees
 a,b=r['a'],r['b']; grid=np.linspace(a,b,145);times=ts.from_datetimes([dt.datetime.fromtimestamp(t/1000,dt.timezone.utc) for t in grid]);alts=ob.at(times).observe(e['sun']).apparent().altaz()[0].degrees
 # localize transit first to avoid huge xatol and wrap boundaries
 rank=np.argmax(alts);aa=grid[max(0,rank-3)];bb=grid[min(144,rank+3)]
 x=minimize_scalar(lambda u:ha(aa+u),bounds=(0,bb-aa),method='bounded',options={'xatol':0.25});noon=aa+x.x
 for q in r['rows']:
  if q['name']=='Zuhur':ref=noon
  else:
   h=q['h']
   if q['name']=='Asar':
    h0=90-abs(p['lat']-dec(noon));h=np.degrees(np.arctan(1/(1+np.tan(np.radians(90-h0))))) if h0>0 else None
   candidates=[]
   if h is not None:
    f=alts-h
    for i in range(144):
     rising=q['name'] in ('Subuh','Terbit')
     if (f[i]<0<=f[i+1] if rising else f[i]>0>=f[i+1]):
      u=grid[i];v=grid[i+1]-u
      candidates.append(u+brentq(lambda d:alt(u+d)-h,0,v,xtol=.1))
   ref=min(candidates,key=lambda x:abs(x-noon)) if candidates else None
  t=q['t']; diff=(t-ref)/1000 if t is not None and ref is not None else None
  rows.append([p['name'],r['date'],q['name'],t,ref,diff,t is None and ref is None])
with (root/'event_audit.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['city','date','event','studio_epoch_ms','direct_DE421_epoch_ms','delta_sec','both_missing']);w.writerows(rows)
present=[abs(x[5]) for x in rows if x[5] is not None];missing=sum(x[6] for x in rows);bad=sum((x[3] is None)!=(x[4] is None) for x in rows)
print(len(rows),'cases;',len(present),'compared;',missing,'both missing;',bad,'missing inconsistent; max abs seconds',max(present))
