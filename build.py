#!/usr/bin/env python3
"""Demo Kit 2 · junta todo en un solo archivo sin conexión: dist/demokit2.html   (uso: python3 build.py)
El código se edita en src/; index.html carga esos archivos sueltos y no necesita build."""
import base64, re
from pathlib import Path
R = Path(__file__).resolve().parent; h = (R/'index.html').read_text('utf-8')
def lee(p):
    t = (R/p).read_text('utf-8')
    if re.search(r'</script', t, re.I): raise SystemExit(f'ERROR: {p} contiene </script')
    return t
a, b = h.index('<!--NUCLEO-->'), h.index('<!--/NUCLEO-->')
nuc = '\n'.join(lee(p) for p in re.findall(r'src="([^"]+)"', h[a:b])) + '\n' + lee('src/core/worker.js')     # el mismo texto arranca a los trabajadores
plug = f'<script type="text/plain" id="plugin-ejemplo">\n{lee("plugins/vidrio_soplado.js")}</script>\n'
h = h[:a] + f'<script id="nucleo">\n{nuc}\n</script>\n' + plug + h[b+len('<!--/NUCLEO-->'):]
h = re.sub(r'<script src="([^"]+)"></script>', lambda m: f'<script>\n{lee(m[1])}</script>', h)
h = re.sub(r'<link rel="stylesheet" href="(src/[^"]+)">', lambda m: f'<style>\n{lee(m[1])}</style>', h)
ico = 'data:image/svg+xml;base64,' + base64.b64encode((R/'assets/logo.svg').read_bytes()).decode()
h = h.replace('<link rel="manifest" href="site.webmanifest">\n', '')      # el archivo único no se instala
h = h.replace('<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">\n', '').replace('href="assets/logo.svg"', f'href="{ico}"').replace('src="assets/logo.svg"', f'src="{ico}"')
(R/'dist').mkdir(exist_ok=True); (R/'dist/demokit2.html').write_text(h, 'utf-8'); print('dist/demokit2.html', len(h.encode())//1024, 'KB')
