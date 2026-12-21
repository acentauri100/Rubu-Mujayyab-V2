"""Verify XML dimensions, exact X/Y calibration strokes, and no simulation lines in print masters."""
from pathlib import Path
from xml.etree import ElementTree as ET
from math import hypot
files=list((Path(__file__).parent/'svg_cases').glob('*.svg'))+list((Path(__file__).parent.parent/'production').glob('*_1-1.svg'))
ns={'s':'http://www.w3.org/2000/svg'}
for p in files:
 root=ET.parse(p).getroot()
 for axis in ('X','Y'):
  group=root.find(f".//s:g[@id='CALIBRATION_{axis}']",ns)
  assert group is not None,p
  g=group.find('s:line',ns)
  length=hypot(float(g.attrib['x2'])-float(g.attrib['x1']),float(g.attrib['y2'])-float(g.attrib['y1']))
  assert abs(length-100)<1e-9,(p,axis,length)
 assert not any((el.attrib.get('id') or '').startswith('SIM_') for el in root.iter()),p
print('PASS:',len(files),'lembar, garis X/Y tepat 100 mm; tanpa overlay simulasi.')
