#!/usr/bin/env python3
"""Arma src/fuentes.css: recorta las tipografías a las letras que el juego usa de verdad y las mete en base64.
   python3 tools/fuentes.py CARPETA     (CARPETA: paquetes @fontsource ya descargados; pide fonttools y brotli)
Las tipografías son libres (SIL OFL 1.1). Al recortarlas se les cambia el nombre interno, como pide la licencia cuando el nombre está reservado."""
import base64, glob, io, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = sys.argv[1]
usadas = set(map(chr, range(32, 127))) | set('¡¿«»“”„‘’…–—·×°ªº•')
for f in glob.glob(R + '/src/textos/*.txt') + glob.glob(R + '/src/*.js') + [R + '/tienda/textos.js']:
    t = open(f, encoding='utf8').read(); usadas |= set(t) | set(t.upper()) | set(t.lower())
latin = {c for c in usadas if ord(c) < 0x250 or 0x2000 <= ord(c) < 0x2070}; cir = {c for c in usadas if 0x400 <= ord(c) < 0x500}
# nombre en el juego, peso css, paquete, peso, parte
LISTA = [('Titulos', '400 900', 'piedra', 400, 'latin'), ('Titulos', '400 900', 'alegreya-sans', 900, 'cyrillic'),
         ('Voz', '400 700', 'macondo', 400, 'latin'), ('Voz', '400 700', 'underdog', 400, 'cyrillic'),
         ('Cuerpo', '100 500', 'alegreya-sans', 500, 'latin'), ('Cuerpo', '100 500', 'alegreya-sans', 500, 'cyrillic'),
         ('Cuerpo', '600 900', 'alegreya-sans', 800, 'latin'), ('Cuerpo', '600 900', 'alegreya-sans', 800, 'cyrillic')]
css = '/* Piedra, Macondo, Alegreya Sans y Underdog, recortadas con tools/fuentes.py. Licencia SIL OFL 1.1: docs/LICENCIAS-TERCEROS.md */\n'; total = 0
for nombre, peso, paq, w, parte in LISTA:
    for p in ([parte, 'latin-ext'] if parte == 'latin' else [parte]):
        ruta = f'{D}/{paq}/package/files/{paq}-{p}-{w}-normal.woff2'
        if not os.path.exists(ruta): continue
        F = TTFont(ruta); tiene = {c for c in F.getBestCmap()}
        quiero = {ord(c) for c in (cir if parte == 'cyrillic' else latin)} & tiene
        if p == 'latin-ext': quiero = {c for c in quiero if c > 0xFF and c < 0x2000}
        if not quiero: continue
        o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'lnum', 'tnum', 'mark', 'mkmk', 'ccmp', 'locl']; o.hinting = False; o.name_IDs = [0, 1, 2, 4, 6, 13, 14]; o.notdef_outline = True
        s = subset.Subsetter(o); s.populate(unicodes=quiero); s.subset(F)
        for n in F['name'].names:
            if n.nameID in (1, 4): n.string = 'Nexus ' + nombre
            if n.nameID == 6: n.string = 'Nexus' + nombre
        b = io.BytesIO(); F.flavor = 'woff2'; F.save(b); b = b.getvalue(); total += len(b)
        rango = ','.join(f'U+{a:X}' + (f'-{z:X}' if z > a else '') for a, z in __import__('functools').reduce(lambda l, c: (l[:-1] + [(l[-1][0], c)]) if l and c == l[-1][1] + 1 else l + [(c, c)], sorted(quiero), []))
        css += f'@font-face{{font-family:"{nombre}";font-weight:{peso};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode(b).decode()}) format("woff2");unicode-range:{rango}}}\n'
        print(f'{nombre:8} {paq:14} {w} {p:10} {len(quiero):4} letras {len(b) / 1024:6.1f} KB')
open(R + '/src/fuentes.css', 'w', encoding='utf8').write(css); print(f'total {total / 1024:.0f} KB')
