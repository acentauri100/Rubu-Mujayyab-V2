"""Build single-file HTML offline. Python 3; no external dependencies."""
from pathlib import Path
root=Path(__file__).resolve().parent.parent
p=(root/'index.template.html').read_text(encoding='utf8')
css=(root/'src/style.css').read_text(encoding='utf8')
scripts='\n'.join((root/'src'/f'{f}.js').read_text(encoding='utf8').replace('</script','<\\/script') for f in ['cities','ephemeris','math','vector','modules','lessons','app'])
(root/'index.html').write_text(p.replace('/*CSS*/',css).replace('/*SCRIPTS*/',scripts),encoding='utf8')
print('index.html:',(root/'index.html').stat().st_size,'bytes')
