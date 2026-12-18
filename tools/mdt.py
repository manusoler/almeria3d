"""Genera la cuadrícula urbana para 'npm run mapa -- … --mdt archivo.json'.

Requiere numpy, scipy, pyproj y rasterio. El GeoTIFF se puede pasar como
argumento o descargar una vez del WCS del IGN con --descargar. Obra
derivada de MDT05, CC BY 4.0 scne.es. No se ejecuta en el navegador.
"""

import argparse
import base64
import hashlib
import json
from pathlib import Path
import urllib.request

import numpy as np
from pyproj import Transformer
import rasterio
from scipy.ndimage import gaussian_filter, map_coordinates

WCS = "https://servicios.idee.es/wcs-inspire/mdt?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=Elevacion25830_5&SUBSET=x(543920,555700)&SUBSET=y(4073780,4082320)&FORMAT=image/tiff"
# En metros, la misma proyección local que en src/geo.js y src/elevation.js.
X, Z, W, H, STEP = -3630, -4950, 2289, 1657, 5


def local_grid(path):
    out = np.empty((H, W), dtype=np.int16)
    with rasterio.open(path) as src:
        trans = Transformer.from_crs(4258, src.crs, always_xy=True)
        raster = src.read(1, masked=True).astype('float32')
        if np.any(raster.mask):
            raise ValueError('La cobertura MDT05 debe ser continua.')
        # Evita escalones debidos al redondeo de la cobertura WCS al metro.
        data = gaussian_filter(raster.data, 0.94)
        lon = -2.464 + (X + np.arange(W) * STEP) / 89200
        for start in range(0, H, 64):
            lat = 36.84 - (Z + np.arange(start, min(start + 64, H)) * STEP) / 111000
            cols, rows = ~src.transform * trans.transform(*np.meshgrid(lon, lat))
            if (np.min(rows) < .5 or np.max(rows) > src.height - .5 or
                    np.min(cols) < .5 or np.max(cols) > src.width - .5):
                raise ValueError('El ráster no cubre toda la ciudad.')
            samples = map_coordinates(data, [rows - .5, cols - .5], order=1)
            if np.min(samples) < -50 or np.max(samples) > 999:
                raise ValueError('Cotas fuera de rango.')
            out[start:start + len(lat)] = np.rint(samples * 10)
    return out


def encode(grid):
    # Diferencias horizontales en decímetros y primer punto relativo a la
    # fila anterior. Se usa 255 como escape para deltas de más de 12,7 m.
    delta = np.diff(grid, axis=1, prepend=grid[:, :1])
    delta[:, 0] = np.diff(grid[:, 0], prepend=np.int16(0))
    data = delta.ravel()
    large = np.flatnonzero(np.abs(data) > 127)
    stream = bytearray()
    last = 0
    for i in large:
        stream.extend((data[last:i] + 127).astype(np.uint8).tobytes())
        stream.append(255)
        stream.extend(int(data[i]).to_bytes(2, 'little', signed=True))
        last = i + 1
    stream.extend((data[last:] + 127).astype(np.uint8).tobytes())
    return base64.b64encode(stream).decode('ascii')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('geotiff', type=Path)
    parser.add_argument('salida', type=Path)
    parser.add_argument('--descargar', action='store_true')
    args = parser.parse_args()
    if args.descargar and not args.geotiff.exists():
        args.geotiff.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(WCS, timeout=100) as response:
            geo = response.read()
        if not geo.startswith((b'II', b'MM')):
            raise ValueError('El WCS no devolvió un GeoTIFF.')
        args.geotiff.write_bytes(geo)
    grid = local_grid(args.geotiff)
    result = dict(source='MDT05', hash=hashlib.sha256(args.geotiff.read_bytes()).hexdigest(),
                  credit='Obra derivada de MDT05 CC BY 4.0 scne.es', deltas=encode(grid))
    args.salida.parent.mkdir(parents=True, exist_ok=True)
    args.salida.write_text(json.dumps(result, separators=(',', ':')), encoding='utf-8')
    print(f'{W} × {H} a {STEP} m · de {grid.min()/10} a {grid.max()/10} m')


if __name__ == '__main__':
    main()
