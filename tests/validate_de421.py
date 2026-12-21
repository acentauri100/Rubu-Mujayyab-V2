"""Independent comparison using Skyfield direct topocentric DE421, not interpolated table."""
import sys,json,datetime as dt,math,csv
from pathlib import Path
from skyfield.api import load_file, load, wgs84
import numpy as np
file=Path(__file__).parent
kernel=Path(sys.argv[1]);e=load_file(str(kernel));ts=load.timescale(builtin=True)
data=json.loads((file/'positions.json').read_text())
def diff(a,b):return (a-b+180)%360-180
errs=[]
for row in data:
 p=row['p'];t=ts.from_datetime(dt.datetime.fromtimestamp(row['t']/1000,dt.timezone.utc))
 obs=(e['earth']+wgs84.latlon(p['lat'],p['lon'],elevation_m=p['elev'])).at(t)
 rec=[dt.datetime.fromtimestamp(row['t']/1000,dt.timezone.utc).isoformat(),p['lat'],p['lon']]
 pos=[]
 for body in ['sun','moon']:
  a=obs.observe(e[body]).apparent();alt,az,_=a.altaz();pos.append(a)
  q=row[body];rec+=[(q[0]-alt.degrees)*3600,diff(q[1],az.degrees)*3600]
 rec+=[(row['elong']-pos[0].separation_from(pos[1]).degrees)*3600]
 errs.append(rec)
with (file/'ephemeris_audit.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['UTC','lat','lon','Sun_alt_arcsec','Sun_az_arcsec','Moon_alt_arcsec','Moon_az_arcsec','Elong_arcsec']);w.writerows(errs)
v=np.abs(np.array([r[3:] for r in errs]));print('n=',len(v));print('median abs arcsec',np.median(v,axis=0));print('max abs arcsec',v.max(axis=0))
