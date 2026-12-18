#!/usr/bin/env python3
"""Estimate the colour of the flat roofs from PNOA MA for the game.

Samples only within the roof outlines, without courtyards or dark shadows.
Only one palette index per valid location is kept. The WMS tiles stay in
.cache/geo. See docs/referencias.md for attribution.
"""
import argparse
import collections
import io
import json
import math
import pathlib
import subprocess
import time
import urllib.parse
import urllib.request

import numpy as np
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parents[1]
CACHE = ROOT / '.cache' / 'geo' / 'tejados'
ORIGIN = (-3500, -4850)
DX, DZ = 2240, 2048
RES = .625
WIDTH, HEIGHT = round(DX/RES), round(DZ/RES)
SOURCE = 'https://www.ign.es/wms-inspire/pnoa-ma?'


def fetch(i, j, download):
    path = CACHE / ('%s_%s.jpg' % (i, j))
    if path.exists():
        return path
    if not download:
        raise FileNotFoundError(f'Falta {path}, usa --descargar.')
    u, v = ORIGIN[0]+DX*i, ORIGIN[1]+DZ*j
    bounds = (36.84-(v+DZ)/111000, -2.464+u/89200, 36.84-v/111000, -2.464+(u+DX)/89200)
    params = dict(SERVICE='WMS', VERSION='1.3.0', REQUEST='GetMap',
                  LAYERS='OI.OrthoimageCoverage', STYLES='', FORMAT='image/jpeg',
                  CRS='EPSG:4258', BBOX=','.join('%.9f' % value for value in bounds),
                  WIDTH=WIDTH, HEIGHT=HEIGHT)
    query = urllib.request.Request(SOURCE+urllib.parse.urlencode(params),
                                    headers={'User-Agent': 'AlmeriaATuAire/1.0'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(query, timeout=100) as incoming:
                data = incoming.read()
            with Image.open(io.BytesIO(data)) as picture:
                if picture.size != (WIDTH, HEIGHT):
                    raise ValueError(f'Tamaño inesperado en {path}')
                picture.verify()
            path.write_bytes(data)
            return path
        except (OSError, ValueError):
            if attempt == 2:
                raise
            time.sleep(2**attempt)


def to_tile(t):
    x, z = t[:2]
    return (math.floor((x-ORIGIN[0])/DX), math.floor((z-ORIGIN[1])/DZ))


def sample(picture, base, shape):
    def local(ring):
        return [((x-base[0])*WIDTH/DX, (z-base[1])*HEIGHT/DZ) for x, z in ring]
    outline = local(shape[2])
    xmin = max(0, math.floor(min(p[0] for p in outline)))
    xmax = min(WIDTH, math.ceil(max(p[0] for p in outline)))
    ymin = max(0, math.floor(min(p[1] for p in outline)))
    ymax = min(HEIGHT, math.ceil(max(p[1] for p in outline)))
    if xmax-xmin < 3 or ymax-ymin < 3:
        return
    mask = Image.new('1', (xmax-xmin, ymax-ymin))
    draw = ImageDraw.Draw(mask)

    def cut(pts, value):
        poly = [(x-xmin, y-ymin) for x, y in pts]
        draw.polygon(poly, fill=value)
        draw.line(poly+[poly[0]], fill=0, width=3)
    cut(outline, 1)
    for hole in shape[3]:
        cut(local(hole), 0)
    colours = picture[ymin:ymax, xmin:xmax][np.asarray(mask)]
    if len(colours) < 14:
        return
    r, g, b = colours.astype(np.int16).T
    # Ignore vegetation, traffic, blue photovoltaic panels and strong shadows.
    valid = (r > 110) & (g > 71) & (r+10 >= g) & (r+8 >= b) & (g+14 >= b)
    if np.count_nonzero(valid) < max(11, len(r)*.33):
        return
    red, green, blue = np.median(colours[valid], axis=0)
    light = (.32*red+.52*green+.16*blue)
    chroma = .79*(red-green)+.21*(red-blue)
    if chroma > 40 and red-green > 25:
        return 12+int(light > 141)+int(light > 166)+int(light > 192)
    if chroma > 20 and red-green > 14:
        return 8+int(light > 141)+int(light > 168)+int(light > 194)
    if red-blue > 17 and red-green > 2:
        return 4+int(light > 151)+int(light > 182)+int(light > 210)
    return int(light > 162)+int(light > 195)+int(light > 225)


def collect(download, source):
    CACHE.mkdir(parents=True, exist_ok=True)
    records = collections.defaultdict(list)
    result = {}
    with subprocess.Popen(['node', ROOT/'tools'/'tejados.mjs', source], stdout=subprocess.PIPE) as process:
        for line in process.stdout:
            record = json.loads(line)
            i, j = to_tile(record)
            if 0 <= i < 5 and 0 <= j < 4:
                records[i, j].append(record)
    if process.returncode:
        raise RuntimeError('No se pudo obtener la geometría')
    for (i, j), group in sorted(records.items(), key=lambda p: -len(p[1])):
        if len(group) < 36:
            continue
        base = (ORIGIN[0]+DX*i, ORIGIN[1]+DZ*j)
        path = fetch(i, j, download)
        with Image.open(path) as src:
            picture = np.asarray(src.convert('RGB'))
            for rec in group:
                colour = sample(picture, base, rec)
                if colour is None:
                    continue
                x = math.floor((rec[0]-ORIGIN[0])*2+.5)
                z = math.floor((rec[1]-ORIGIN[1])*2+.5)
                result[z*22500+x] = colour
        print(i, j, len(group), 'procesados,', len(result), 'con color', flush=True)
    return result


def pack(records):
    # Sorted deltas and 4-bit colour. Use a URL-safe alphabet in JS files.
    alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
    last, out = 0, []
    for pos, index in sorted(records.items()):
        n = (pos-last)*16+index
        last = pos
        while n >= 32:
            out.append(alphabet[32+n%32])
            n //= 32
        out.append(alphabet[n])
    return ''.join(out)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--mapa', type=pathlib.Path, default=ROOT/'assets'/'almeria.json.gz')
    parser.add_argument('--descargar', action='store_true')
    parser.add_argument('--salida', type=pathlib.Path, default=ROOT/'src'/'cubiertas-plan.js')
    args = parser.parse_args()
    table = collect(args.descargar, args.mapa)
    print(collections.Counter(table.values()))
    args.salida.write_text('// Derived roof hues. PNOA MA © IGN CC BY 4.0 scne.es, © OpenStreetMap contributors.\n'
                           + 'export const swatches=' + repr(pack(table)) + '\n')
