#!/usr/bin/env bash
# Un servidor X nuevo y sin acceso a la pantalla del usuario. Descartar en
# memoria el vídeo sin sonido. Comparar por separado con la captura del lienzo.
set -euo pipefail
cd "$(dirname "$0")"
unset DISPLAY WAYLAND_DISPLAY
export GDK_BACKEND=x11
xvfb-run -a -s '-screen 0 844x390x24 +extension GLX -nolisten tcp' "${PYTHON:-python3}" - "$@" <<'PY'
import argparse
import ast
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import threading
import time

parser = argparse.ArgumentParser(description='Salida de Puerta de Purchena con WebKitGTK en una pantalla virtual.')
parser.add_argument('modo', choices=['control', 'pantalla', 'lienzo'])
parser.add_argument('--estable', action='store_true')
parser.add_argument('--grupo', action='store_true', help='Medir también el grupo de Linux si el ensayo está aislado.')
args = parser.parse_args()
display = os.environ['DISPLAY']
if not re.fullmatch(r':[0-9]+', display):
    parser.error('Se necesita una pantalla virtual nueva.')
if args.modo == 'pantalla' and not shutil.which('ffmpeg'):
    parser.error('Falta FFmpeg con x11grab y libx264.')
memory = None
if args.grupo:
    own = Path(Path('/proc/self/cgroup').read_text().strip().split('::')[-1])
    memory = Path('/sys/fs/cgroup') / own.relative_to('/') / 'memory.current'
    if own == Path('/') or not memory.is_file():
        parser.error('Se necesita un grupo de cgroup v2 reservado a la prueba.')

# Leer "progress" en otro hilo para que FFmpeg nunca espere al navegador.
def progress(pipe):
    for line in pipe:
        key, sep, value = line.strip().partition('=')
        if not sep:
            print(line.strip(), file=sys.stderr, flush=True)
        if key in ['frame', 'total_size', 'out_time_us', 'dup_frames', 'drop_frames'] and value.isdigit():
            stats[key] = int(value)


def encode():
    return subprocess.Popen([
        'ffmpeg', '-hide_banner', '-loglevel', 'error', '-nostats', '-progress', 'pipe:2',
        '-filter_threads', '1', '-f', 'x11grab', '-draw_mouse', '0', '-framerate', '30',
        '-video_size', '844x390', '-i', display, '-an', '-vf', 'fps=30', '-r', '30',
        '-c:v', 'libx264', '-preset', 'ultrafast', '-tune', 'zerolatency', '-threads', '1',
        '-b:v', '4M', '-pix_fmt', 'yuv420p', '-f', 'h264', 'pipe:1'
    ], stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)


def pss(pid):
    lines = Path(f'/proc/{pid}/smaps_rollup').read_text().splitlines()
    return int(next(row.split()[1] for row in lines if row.startswith('Pss:'))) / 1024


def measure():
    start = time.monotonic()
    while not end.is_set():
        # Los subprocesos de WebKit se pueden lanzar desde distintos hilos.
        pending, seen = [app.pid], set()
        total = count = 0
        complete = True
        while pending:
            pid = pending.pop()
            if pid in seen:
                continue
            seen.add(pid)
            try:
                for file in Path(f'/proc/{pid}/task').glob('*/children'):
                    pending.extend(map(int, file.read_text().split()))
                total += pss(pid)
                count += 1
            except (OSError, StopIteration):
                complete = False
        extra = 0
        if video:
            try:
                extra = round(pss(video.pid), 2)
            except (OSError, StopIteration):
                extra = None
        group = round(int(memory.read_text()) / 1048576, 2) if memory else None
        samples.append([round(time.monotonic() - start, 2), len(seen), count,
                        round(total, 2) if complete else None, extra, group])
        end.wait(.5)


def finish(proc):
    try:
        proc.wait(timeout=10)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait()


options = ['--paseo', '--continuo']
if args.estable:
    options.append('--estable')
if args.modo == 'lienzo':
    options.append('--captura')
samples, stats, result = [], {}, {}
end = threading.Event()
measurements = monitor = video = None
app = subprocess.Popen([sys.executable, 'prueba-webkit.py', *options], stdout=subprocess.PIPE, text=True)
try:
    for line in app.stdout:
        print(line.rstrip(), flush=True)
        if not line.startswith('{'):
            continue
        event = ast.literal_eval(line.strip())
        if event.get('trayecto') and not measurements:
            if args.modo == 'pantalla':
                video = encode()
                monitor = threading.Thread(target=progress, args=(video.stderr,))
                monitor.start()
            measurements = threading.Thread(target=measure)
            measurements.start()
        if event.get('fin'):
            result = event
            break
finally:
    end.set()
    if video:
        try:
            if video.poll() is None:
                video.stdin.write('q\n')
                video.stdin.flush()
        except BrokenPipeError:
            pass
        finish(video)
        if monitor:
            monitor.join()
    if measurements:
        measurements.join()
    finish(app)

if not result or app.returncode or len(samples) < 10:
    sys.exit('El ensayo no llegó al final del Paseo con muestras suficientes.')
if video and (video.returncode or not stats.get('total_size') or stats.get('out_time_us', 0) < 1000000):
    sys.exit('No se pudo confirmar la codificación de vídeo.')
print(json.dumps({
    'modo': args.modo, 'perfil': args.estable, 'vídeo': stats, 'web': result,
    'columnas': ['segundos', 'procesos', 'leídos', 'pssWebMiB', 'pssFFmpegMiB', 'grupoMiB'],
    'muestras': samples
}, ensure_ascii=False))
PY
