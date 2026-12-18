#!/usr/bin/env python3
"""Match municipal floor counts to the street-map buildings.

The output contains model parameters and simplified roof setbacks relative
to the existing game geometry. It carries no addresses, exact dates or
parcel IDs. Requires the same input files and Python packages as manzanas.py.
"""
import argparse
import collections
import gzip
import json
import math
import pathlib

import numpy as np
import shapely as geo

from manzanas import CACHE, ROOT, cache_read, cache_shapes, clean


def key(building):
    # Use the actual shape, not an array index from a particular PBF.
    # An edited outline or an updated mapped height invalidates the match.
    value = 2166136261
    for x, z in building['points']:
        for v in (x, z):
            value = (value ^ math.floor(v*20+.5))*16777619 & 0xffffffff
    return (value ^ math.floor(building.get('height', 0)*10+.5))*16777619 & 0xffffffff


def period(use, year):
    if use in ('industrial', 'agriculture'):
        return 7
    if use == 'publicServices':
        return 8
    if use in ('retail', 'office'):
        return 9
    if not year:
        return 0
    return 1 if year <= 1938 else 2 if year <= 1967 else 3 if year <= 1983 else 4 if year <= 1999 else 5 if year <= 2014 else 6


def index(records):
    geometry, labels = [], []
    for use, year, parts in records:
        era = period(use, year)
        for levels, part in parts:
            geometry.append(clean(part))
            labels.append((levels, era))
    return geo.STRtree(geometry), labels


def relative_points(ring, anchor):
    xy = np.rint((geo.get_coordinates(ring)[:-1]-anchor)*10).astype(int)
    return np.diff(xy, axis=0, prepend=[[0, 0]]).ravel().tolist()


def setback(shape, footprint, anchor):
    # Neighbouring lots often differ by a few centimetres. Close the
    # slivers before simplifying, then constrain the result to the block.
    s = clean(shape.buffer(.34, join_style='mitre').buffer(-.424, join_style='mitre'))
    s = s.simplify(.434).intersection(footprint.buffer(-.084))
    for p in geo.get_parts(s):
        if p.geom_type != 'Polygon' or p.area < 18:
            continue
        p = geo.set_precision(clean(p.simplify(.33)), .1)
        if p.geom_type != 'Polygon' or p.area < 18 or p.area*2/p.length < 1.81:
            continue
        if p.area-p.intersection(footprint).area > max(.47, p.area*.012):
            continue
        outline = relative_points(p.exterior, anchor)
        if len(outline) > 176:
            continue
        holes = [relative_points(r, anchor) for r in p.interiors if geo.Polygon(r).area > 8]
        yield [outline, *holes]


def tiers(footprint, parts, weights, main, anchor):
    # A gallery of shops / car park with several blocks of flats above
    # it should not be extruded to the height of the tallest staircase.
    area = footprint.area
    if not 121 < area < 14260 or len(parts) > 136:
        return main, []
    important = [n for n, a in weights.items() if a > max(26, area*.093)]
    if not important or max(important)-min(important) < 2:
        return main, []
    lower = min(important)
    upper = [n for n in important if n >= lower+2]
    if main > lower and main not in upper:
        upper.append(main)
    if not upper:
        return main, []
    groups = []
    for n in sorted(upper, reverse=True):
        if groups and groups[-1][-1]-n < 2:
            groups[-1].append(n)
        else:
            groups.append([n])
    cutoff = [min(g) for g in groups]
    cap = [max(g, key=lambda n: weights[n]) for g in groups]
    bodies = []
    for i, levels in enumerate(cap):
        patches = [p for n, p in parts if n >= cutoff[i] and (i == 0 or n < cutoff[i-1])]
        for rings in setback(geo.union_all(patches), footprint, anchor):
            bodies.append([levels, *rings])
    # If we could not reconstruct the main mass, keep the single height.
    if not bodies or len(bodies) > 14:
        return main, []
    drawn = sum(geo.Polygon(np.cumsum(np.reshape(r, (-1, 2)), axis=0)*.1).area
                for _, r, *_ in bodies)
    if drawn < max(area*.145, sum(weights[n] for n in upper)*.761):
        return main, []
    return lower, bodies


def match(b, tree, labels, report):
    if (b.get('part') or b.get('minHeight') or b.get('roof') or
            b.get('type') in ('greenhouse', 'shed', 'garage', 'hut', 'ruins', 'roof', 'kiosk')):
        return
    shape = clean(geo.Polygon(b['points'], b.get('holes')))
    if shape.area < 16:
        return
    old = b.get('height') or 0
    n0 = round(old/3.1)
    if old and (abs(old-3.1*n0) > .052 or n0 < 2):
        return
    weights = collections.Counter()
    ages = collections.Counter()
    parts = []
    for j in tree.query(shape):
        levels, era = labels[j]
        patch = shape.intersection(tree.geometries[j])
        if patch.area < .5:
            continue
        weights[levels] += patch.area
        ages[era] += patch.area
        parts.append((levels, patch))
    if not weights:
        return
    coverage = sum(weights.values())/shape.area
    if coverage < .552 or coverage > 1.168:
        return
    main = max(weights, key=lambda n: weights[n]*(n+.31)**.82)
    era = max(ages, key=ages.get)
    strong = coverage > .807 and weights[main]/shape.area > .548
    tall = n0 >= 17 and n0-main > 4
    if old and not tall and not (strong and abs(n0-main) >= 3):
        return
    if b.get('type') in ('church', 'cathedral', 'hospital', 'stadium') and not tall:
        return
    if not old and era == 7 and b.get('type') not in ('yes', 'warehouse', 'industrial'):
        return
    lower, crowns = tiers(shape, parts, weights, main, b['points'][0])
    report['correcciones' if old else 'estimaciones'] += 1
    report['escalonados'] += bool(crowns)
    report['cuerpos'] += len(crowns)
    return [key(b), lower, era, *crowns]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--mapa', type=pathlib.Path, default=ROOT/'assets'/'almeria.json.gz')
    parser.add_argument('--salida', type=pathlib.Path, default=ROOT/'src'/'alturas-plan.js')
    parser.add_argument('--archivo', type=pathlib.Path, default=CACHE/'BU04900.zip')
    parser.add_argument('--cache', type=pathlib.Path, default=CACHE/'buildmodel.jsonl')
    opt = parser.parse_args()
    if not opt.cache.exists() or opt.cache.stat().st_mtime < opt.archivo.stat().st_mtime:
        cache_shapes(opt.archivo, opt.cache)
    tree, labels = index(cache_read(opt.cache))
    with gzip.open(opt.mapa) as stream:
        buildings = json.load(stream)['buildings']
    report = collections.Counter()
    keys = collections.Counter(key(b) for b in buildings)
    with opt.salida.open('w') as stream:
        print('// Geometría de juego basada en datos de la Dirección General del Catastro', file=stream)
        print('// y © OpenStreetMap contributors (ODbL). Véase docs/referencias.md.', file=stream)
        print('// Generado por tools/alturas.py. Cada contorno parte del primer punto del edificio.', file=stream)
        print('export const profiles=[', file=stream)
        for b in buildings:
            if keys[key(b)] != 1:
                continue
            row = match(b, tree, labels, report)
            if row:
                print(json.dumps(row, separators=(',', ':'))+',', file=stream)
        print(']', file=stream)
    print(report)


if __name__ == '__main__':
    main()
