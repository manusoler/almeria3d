#!/usr/bin/env python3
"""Build a low-detail scenery model for gaps in the street map.

Input is the public INSPIRE Buildings download for municipality 04900 and
the local game map. Neither source file nor parcel identifiers are included
in the result. See docs/referencias.md for attribution and conditions.
"""
import argparse
import collections
import gzip
import json
import pathlib
import sys
import urllib.request
import zipfile

from lxml import etree
import numpy as np
from pyproj import Transformer
import shapely as geo

URL = ('https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/04/'
       '04900-ALMERIA/A.ES.SDGC.BU.04900.zip')
ROOT = pathlib.Path(__file__).resolve().parents[1]
CACHE = ROOT/'.cache'/'geo'
TARGET = ROOT/'src'/'manzanas-plan.js'
EXTENT = geo.box(-3500, -4850, 7650, 3200)
project = Transformer.from_crs(25830, 4258, always_xy=True).transform


def canvas(ring):
    a = np.fromstring(ring.text, sep=' ').reshape((-1, 2))
    x, z = project(a[:, 0], a[:, 1])
    return np.column_stack(((x+2.464)*89200, (36.84-z)*111000))


def shapes(item):
    for patch in item.iter('{*}PolygonPatch'):
        outer = patch.find('./{*}exterior//{*}posList')
        if outer is None:
            continue
        shell = canvas(outer)
        if not (-3550 < shell[0, 0] < 7700 and -4900 < shell[0, 1] < 3250):
            continue
        holes = [canvas(r) for r in patch.findall('./{*}interior//{*}posList')]
        geom = geo.Polygon(shell, holes)
        if not geom.is_valid:
            geom = geo.make_valid(geom)
        for part in geo.get_parts(geom):
            if part.geom_type == 'Polygon' and part.area >= 4 and EXTENT.covers(part):
                yield part


def source(archive, tag):
    filename = next(n for n in archive.namelist() if n.lower().endswith('.'+tag.lower()+'.gml'))
    with archive.open(filename) as stream:
        context = etree.iterparse(stream, tag='{*}'+tag, events=('end',), no_network=True, resolve_entities=False)
        for _, item in context:
            code = item.get('{http://www.opengis.net/gml/3.2}id') or next(iter(item.attrib.values()))
            code = code.split('.')[-1].split('_')[0]
            yield code, item
            parent = item.getparent()
            item.clear()
            while parent.getprevious() is not None:
                del parent.getparent()[0]


def models(filename):
    # Fuse neighbouring volumes of the same height before selecting a
    # silhouette. Store a construction period, never an address or a date.
    meta = {}
    groups = collections.defaultdict(list)
    with zipfile.ZipFile(filename) as archive:
        for code, element in source(archive, 'Building'):
            use = element.findtext('.//{*}currentUse', '')
            date = element.findtext('.//{*}beginning', '')
            era = int(date[:4]) if date[:4].isdigit() else 0
            meta[code] = (use.split('_')[-1], era)
        print('Usos', collections.Counter(k[0] for k in meta.values()), file=sys.stderr, flush=True)
        for code, item in source(archive, 'BuildingPart'):
            n = int(item.findtext('.//{*}numberOfFloorsAboveGround', '0') or '0')
            if not 0 < n <= 35:
                continue
            for shape in shapes(item):
                groups[code].append((n, shape))
    print('Grupos en el recorte', len(groups), file=sys.stderr, flush=True)
    for code, parts in groups.items():
        use, era = meta.get(code, ('', 0))
        yield use, era, parts


def cache_shapes(src, out):
    with out.open('w') as stream:
        for use, year, parts in models(src):
            shapes = [[n, geo.to_wkt(poly, rounding_precision=2)] for n, poly in parts]
            print(json.dumps([use, year, shapes], separators=(',', ':')), file=stream)


def cache_read(src):
    with src.open() as stream:
        for line in stream:
            use, year, parts = json.loads(line)
            yield use, year, [(n, geo.from_wkt(text)) for n, text in parts]

def clean(polygon):
    if not polygon.is_valid:
        polygon = polygon.buffer(0)
    return polygon


def trees(world):
    existing = [clean(geo.Polygon(b['points'], b.get('holes'))) for b in world['buildings']
                if not b.get('minHeight') and len(b['points']) > 2]
    lanes = []
    for r in world['roads']:
        if r.get('bridge') or len(r['points']) < 2:
            continue
        radius = r['width']*.5 + (.61 if r.get('foot') else .99)
        lanes.append(geo.LineString(r['points']).buffer(radius, quad_segs=2))
    return geo.STRtree(existing), geo.STRtree(lanes)


def carve(skin, tree, minimum):
    if not skin.is_valid:
        skin = clean(skin)
    overlapping = tree.query(skin, predicate='intersects')
    if not len(overlapping):
        return skin
    if len(overlapping) > 160:
        return None
    cover = geo.union_all(tree.geometries.take(overlapping))
    free = skin.difference(cover)
    if free.area < max(14, skin.area*minimum):
        return None
    return free


def ring(shape):
    # Keep a much smaller outline than the source geometry. Make adjoining
    # walls visually flush, with at least one render pixel between buildings.
    p = clean(shape.simplify(.54))
    if p.geom_type != 'Polygon' or p.area < 14:
        return
    rectangle = p.minimum_rotated_rectangle
    q = rectangle if rectangle.area < p.area*1.042 else p
    if q.length > 723 or q.area > 5600:
        return
    q = q.buffer(-.133, join_style='mitre').simplify(.497)
    if q.geom_type != 'Polygon' or q.area < 13:
        return
    if any(geo.Polygon(h).area > 22 for h in q.interiors):
        return
    if q.area*2/q.length < 1.318:
        return
    a = np.rint(geo.get_coordinates(q.exterior)[:-1]*5).astype(int)
    if not 3 <= len(a) < 30:
        return
    b = geo.Polygon(a)
    if not b.is_valid or b.minimum_clearance < 1.41:
        return
    return b


def style(use, year, n):
    if use in ('industrial', 'agriculture'):
        return 1
    if use == 'publicServices':
        return 2
    if use in ('retail', 'office'):
        return 3
    if 0 < year <= 1938:
        return 4
    if 1938 < year <= 1967 and n <= 3:
        return 5
    if year >= 2000:
        return 6
    return 0


def dominant_levels(parts):
    occupied = collections.Counter()
    for n, p in parts:
        occupied[n] += p.area
    # Ignore tiny stair-towers and use the storey count of the main volume.
    return max(occupied, key=lambda n: occupied[n]*(n+.31)**.82)


def skins(parts):
    n = dominant_levels(parts)
    surface = geo.union_all([clean(p) for _, p in parts])
    if not 14 < surface.area < 7410:
        return
    for polygon in geo.get_parts(surface):
        shell = ring(polygon)
        if shell is not None:
            yield n, geo.Polygon(geo.get_coordinates(shell)/5)
        elif polygon.area > 117:
            # Leave gaps at large patios and separate taller wings.
            for level, patch in parts:
                if patch.area > 32 and patch.intersects(polygon):
                    p = ring(patch.intersection(polygon))
                    if p is not None:
                        yield level, geo.Polygon(geo.get_coordinates(p)/5)


def scenery(records, streets, report):
    existing, lanes = streets
    for use, year, parts in records:
        for n, cover in skins(parts):
            report['candidates'] += 1
            shape = carve(cover, existing, .54)
            if shape is None:
                report['covered'] += 1
                continue
            shape = carve(shape, lanes, .34)
            if shape is None:
                report['street'] += 1
                continue
            for p in geo.get_parts(shape):
                if p.geom_type != 'Polygon':
                    continue
                q = ring(p)
                if q is None:
                    continue
                report['scenery'] += 1
                yield n, style(use, year, n), q


def write(target, models):
    output = []
    for n, typ, q in models:
        coords = geo.get_coordinates(q.exterior)[:-1].astype(int).tolist()
        u, v = coords.pop(0)
        record = [n, typ, u, v]
        for x, z in coords:
            record.extend((x-u, z-v))
            u, v = x, z
        output.append(record)
    output.sort(key=lambda t: (t[3]//256, t[2]//256, t[3], t[2]))
    with target.open('w') as stream:
        print('// Procedural urban scenery. See tools/manzanas.py and docs/referencias.md.', file=stream)
        print('// Adapted from DGC INSPIRE Buildings and OpenStreetMap contributors (ODbL).', file=stream)
        print('export const blocks=[', file=stream)
        for record in output:
            print(json.dumps(record, separators=(',', ':'))+',', file=stream)
        print(']', file=stream)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archivo', type=pathlib.Path, nargs='?', default=CACHE/'BU04900.zip')
    parser.add_argument('--mapa', type=pathlib.Path, default=ROOT/'assets'/'almeria.json.gz')
    parser.add_argument('--salida', type=pathlib.Path, default=TARGET)
    parser.add_argument('--descargar', action='store_true')
    parser.add_argument('--cache', type=pathlib.Path)
    opt = parser.parse_args()
    if opt.descargar:
        opt.archivo.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(URL, opt.archivo)
    if opt.cache:
        if not opt.cache.exists() or opt.cache.stat().st_mtime < opt.archivo.stat().st_mtime:
            cache_shapes(opt.archivo, opt.cache)
        data = cache_read(opt.cache)
    else:
        data = models(opt.archivo)
    with gzip.open(opt.mapa) as stream:
        streets = trees(json.load(stream))
    report = collections.Counter()
    write(opt.salida, scenery(data, streets, report))
    print(report, file=sys.stderr)


if __name__ == '__main__':
    main()
