"""Íconos de escritorio y programa universal de Mac, sin dependencias.
  python3 tools/iconos_escritorio.py web carpeta        → nexus.ico (Windows) y nexus.icns (Mac) desde los PNG de web/
  python3 tools/iconos_escritorio.py --universal intel apple salida → un solo programa para Mac Intel y Apple Silicon"""
import struct, sys
from pathlib import Path


def leer(p):
    return Path(p).read_bytes()


if sys.argv[1] == '--universal':
    partes = [(0x01000007, 3, leer(sys.argv[2])), (0x0100000C, 0, leer(sys.argv[3]))]
    pos, cab, cuerpo = 16384, struct.pack('>II', 0xCAFEBABE, 2), b''
    for cpu, sub, d in partes:
        cab += struct.pack('>IIIII', cpu, sub, pos, len(d), 14)
        relleno = (-len(d)) % 16384
        cuerpo += d + b'\0' * relleno
        pos += len(d) + relleno
    Path(sys.argv[4]).write_bytes(cab.ljust(16384, b'\0') + cuerpo)
else:
    web, sal = Path(sys.argv[1]), Path(sys.argv[2])
    pngs = [(32, leer(web / 'favicon-32.png')), (192, leer(web / 'icon-192.png'))]
    # El .ico guarda los PNG tal cual
    pos, dir_, datos = 6 + 16 * len(pngs), struct.pack('<HHH', 0, 1, len(pngs)), b''
    for t, d in pngs:
        dir_ += struct.pack('<BBBBHHII', t, t, 0, 0, 1, 32, len(d), pos + len(datos))
        datos += d
    (sal / 'nexus.ico').write_bytes(dir_ + datos)
    bloques = b''.join(k + struct.pack('>I', len(d) + 8) + d for k, d in [(b'ic09', leer(web / 'icon-512.png'))])
    (sal / 'nexus.icns').write_bytes(b'icns' + struct.pack('>I', len(bloques) + 8) + bloques)
