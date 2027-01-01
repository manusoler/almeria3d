"""Prepara los sonidos del coupé a partir de tres grabaciones.

python tools/motor.py ruta/496171_1784475-hq.mp3 ruta/659544_13241413-hq.mp3 ruta/54187_230160-hq.mp3
Necesita numpy y ffmpeg. Genera assets/motor.bin y src/motor-banco.js.
Las grabaciones se quedan fuera del repositorio. Los enlaces, los autores y
la licencia están en docs/referencias.md.

La primera es un Toyota Supra en un banco de potencia. Repetir trozos de la
grabación da un gorgoteo: el ruido del local y el cambio de vueltas hacen que
cada nota suba y baje varias veces por segundo. En su lugar se mide cuánto
suena cada orden del cigüeñal a cada régimen y el juego vuelve a formar con
ello una onda limpia. La segunda aporta el aleteo del turbo al soltar el
acelerador y la tercera, el claxon.
"""
from pathlib import Path
import argparse
import subprocess

import numpy as np

BASE = Path(__file__).resolve().parents[1]
SR = 48000
# Un seis cilindros de cuatro tiempos da seis explosiones cada dos vueltas.
# La frecuencia de explosión es rpm/20 y el dibujo se repite cada seis.
CILINDROS = 6
DURACION = 1.2
# Frecuencia de explosión, tramo de la grabación donde medirla y tolerancia.
MEDIDAS = [
    (160, 11.6, 16.5, .08), (200, 18.8, 21, .05), (240, 20.5, 23, .05), (280, 21.5, 24, .05),
    (320, 22.3, 24.5, .05), (360, 23, 25, .05), (400, 23.8, 25.4, .045),
]
# Por debajo los rodillos y los ventiladores tapan el motor. Se separan las
# explosiones de 3.200 rpm, que conserva el timbre del escape. Bajar la
# velocidad de la grabación lo volvería sordo.
BAJOS = [45, 70, 105]
# Órdenes de medio en medio: el dibujo se repite cada dos vueltas.
ORDENES = np.arange(1, 49) / 2
EXPLOSION = np.arange(5, len(ORDENES), 6)
# Sonoridad común a todos los regímenes. La fuerza la pone el juego.
NIVEL = .0955
SILBIDO = 9000


def leer(ruta):
    orden = ['ffmpeg', '-v', 'error', '-i', str(ruta), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(orden, capture_output=True, check=True).stdout, np.float32).astype(float)


def espectros(x, n, salto, relleno=1):
    ventana = np.hanning(n)
    return np.array([np.fft.rfft(x[i:i + n] * ventana, n * relleno) for i in range(0, len(x) - n, salto)])


def camino(puntos, coste, alcance):
    """Recorrido de mayor puntuación, sin saltos bruscos entre instantes."""
    total, origen = puntos[0].copy(), []
    n = puntos.shape[1]
    for fila in puntos[1:]:
        mejor, desde = np.full(n, -1e18), np.zeros(n, int)
        for d in range(-alcance, alcance + 1):
            previo = np.full(n, -1e18)
            a, b = max(0, d), min(n, n + d)
            previo[a:b] = total[a - d:b - d] - coste * d * d
            gana = previo > mejor
            mejor[gana], desde[gana] = previo[gana], (np.arange(n) - d)[gana]
        total = fila + mejor
        origen.append(desde)
    pista = [int(np.argmax(total))]
    for desde in origen[::-1]:
        pista.append(int(desde[pista[-1]]))
    return np.array(pista[::-1])


def seguir_motor(x):
    """Fase de las explosiones en cada muestra, en vueltas de la nota."""
    n, salto, relleno = 9600, 480, 4
    df = SR / (n * relleno)
    nivel = np.log(np.abs(espectros(x, n, salto, relleno)) + 1e-3)
    k = int(60 / df)
    suma = np.cumsum(np.pad(nivel, ((0, 0), (k, k)), 'edge'), 1)
    relieve = np.clip(nivel[:, :suma.shape[1] - 2 * k] - (suma[:, 2 * k:] - suma[:, :-2 * k]) / (2 * k), -1, 3)
    notas = np.exp(np.linspace(np.log(60), np.log(460), 700))
    puntos = sum(peso * relieve[:, np.round(notas * m / df).astype(int)] for m, peso in
                 ((1, 1.4), (2, 1), (3, .8), (4, .6), (.5, .25), (1.5, .25), (2.5, .2)))
    f = notas[camino(puntos, .06, 8)]
    f = np.interp(np.arange(len(x)), np.arange(len(f)) * salto + n / 2, f)
    fase = np.cumsum(f) / SR
    # Corregir lo que falta con la propia nota: su fase no puede girar.
    bajada = x * np.exp(-2j * np.pi * fase)
    ancho = np.hanning(2401)
    resto = np.unwrap(np.angle(np.convolve(bajada, ancho / ancho.sum(), 'same')))
    fase = fase + resto / (2 * np.pi)
    return fase, np.gradient(fase) * SR


def seguir_turbo(x, a, b, abajo, arriba, coste, alcance):
    """Nota del silbido en cada muestra del tramo, en Hz."""
    n, salto = 2048, 240
    trozo = x[int((a - .1) * SR):int((b + .1) * SR)]
    e = np.log(np.abs(espectros(trozo, n, salto, 2)) + 1e-4)
    df = SR / (n * 2)
    i0, i1 = int(abajo / df), int(arriba / df)
    e = e[:, i0:i1] - np.median(e[:, i0:i1], 1, keepdims=True)
    p = camino(e, coste, alcance) + i0
    f = np.interp(np.arange(len(trozo)), np.arange(len(p)) * salto + n / 2, p * df)
    return trozo, np.convolve(np.pad(f, 1200, 'edge'), np.ones(2401) / 2401, 'valid')


def sin_silbidos(x):
    """Quita el turbo y los rodillos del banco, que no siguen al motor."""
    pista = np.zeros(len(x))
    _, f = seguir_turbo(x, 20, 25.5, 2300, 11500, .01, 6)
    pista[int(19.9 * SR):int(19.9 * SR) + len(f)] = f
    n, salto = 2048, 512
    ventana = np.sqrt(np.hanning(n + 1)[:-1])
    y, peso = np.zeros(len(x) + n), np.zeros(len(x) + n)
    f = np.fft.rfftfreq(n, 1 / SR)
    lados = 14
    for i in range(0, len(x) - n, salto):
        e = np.fft.rfft(x[i:i + n] * ventana)
        m = np.abs(e)
        entorno = np.median(np.lib.stride_tricks.sliding_window_view(np.pad(m, lados, 'edge'), 2 * lados + 1), 1)
        freno = np.minimum(1, 1.25 * entorno / (m + 1e-9))
        e *= 1 + (freno - 1) * np.clip((f - 2000) / 500, 0, 1)
        turbo = pista[i + n // 2]
        for nota in (turbo, 2 * turbo) if turbo else ():
            # Rellenar el hueco con el nivel de los lados.
            cerca = np.abs(f - nota) < 700
            borde = (np.abs(f - nota) < 1300) & ~cerca
            if borde.any():
                nivel = np.median(m[borde])
                e[cerca] *= np.minimum(1, nivel / (np.abs(e[cerca]) + 1e-9))
        # Más arriba hay sobre todo aire. Dejar una parte.
        e *= 1 - .7 * np.clip((f - 5000) / 3000, 0, 1)
        y[i:i + n] += np.fft.irfft(e) * ventana
        peso[i:i + n] += ventana ** 2
    return (y / np.maximum(peso, .1))[:len(x)]


def filtrar(x, bajo=0, alto=SR, suave=.25):
    """Paso banda sin desfase, con bordes en coseno."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones(len(f))
    if bajo:
        g *= .5 - .5 * np.cos(np.pi * np.clip((f / bajo - 1 + suave) / suave, 0, 1))
    if alto < SR / 2:
        g *= .5 + .5 * np.cos(np.pi * np.clip((f / alto - 1) / suave, 0, 1))
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))


def afinar(x, fase, inicio, fin, por_vuelta):
    """Remuestrea un tramo para que cada vuelta de la fase mida lo mismo."""
    a, b = inicio, fin
    trozo, vueltas = x[a:b], fase[a:b]
    n = len(trozo)
    fino = 8
    # Interpolar en banda limitada antes de cambiar los tiempos.
    e = np.fft.rfft(trozo * 1.0)
    denso = np.fft.irfft(np.pad(e, (0, n * fino // 2 + 1 - len(e))), n * fino) * fino
    desde = np.ceil(vueltas[0] / CILINDROS) * CILINDROS
    hasta = np.floor(vueltas[-1] / CILINDROS) * CILINDROS
    u = np.arange(desde, hasta, 1 / por_vuelta)
    return np.interp(np.interp(u, vueltas, np.arange(n)) * fino, np.arange(len(denso)), denso)


def rms(x):
    return np.sqrt(np.mean(x ** 2))


def sonoridad(x):
    """Nivel aproximado al oído: pesan poco los graves profundos."""
    f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-3
    a = 12194 ** 2 * f ** 4 / ((f ** 2 + 20.6 ** 2) * np.sqrt((f ** 2 + 107.7 ** 2) * (f ** 2 + 737.9 ** 2)) * (f ** 2 + 12194 ** 2))
    return rms(np.fft.irfft(np.fft.rfft(x) * np.sqrt(a), len(x)))


def medir(x, fase, nota, f, desde, hasta, tolerancia):
    """Amplitud y fase de cada orden, y densidad del aire que queda entre ellos."""
    tramo = np.arange(int(desde * SR), int(hasta * SR))
    dentro = tramo[np.abs(nota[tramo] / f - 1) < tolerancia]
    limpio = afinar(x, fase, dentro[0], dentro[-1], SR / f)
    # Doce ciclos separan medio orden de lo que tiene al lado.
    ciclos = 12
    n = int(round(SR * CILINDROS / f * ciclos))
    ventana = np.hanning(n)
    e = np.mean([np.abs(np.fft.rfft(limpio[i:i + n] * ventana)) ** 2 for i in range(0, len(limpio) - n, n // 4)], 0)

    def cerca(orden, ancho, junta):
        k = int(round(orden * 2 * ciclos))
        return junta(e[k - ancho:k + ancho + 1])
    niveles = []
    for orden in ORDENES:
        suelo = (cerca(orden - .25, 2, np.median) + cerca(orden + .25, 2, np.median)) / 2
        niveles.append(2 / ventana.sum() * np.sqrt(max(cerca(orden, 1, np.max) - suelo, 0)))
    t = np.arange(len(limpio)) * f / 3 / SR
    peso = np.hanning(len(limpio))
    giros = np.array([np.angle(np.sum(limpio * peso * np.exp(-2j * np.pi * o * t))) for o in ORDENES])
    entre = np.arange(.75, 60, .5)
    densidad = np.array([cerca(o, 2, np.mean) for o in entre]) * 2 / (SR * (ventana ** 2).sum())
    return np.array(niveles), giros, (entre * f / 3, densidad), limpio


def separar(limpio, f):
    """Régimen bajo: las mismas explosiones, en el mismo orden, más espaciadas."""
    paso, origen = SR / f, SR / MEDIDAS[0][0]
    # Empezar cada grano donde la onda media cruza hacia arriba.
    media = limpio[:int(len(limpio) / origen) * int(origen)].reshape(-1, int(origen)).mean(0)
    inicio = int(np.argmin(np.abs(np.roll(media, 1) + media) - 1e3 * (np.diff(np.append(media[-1], media)) > 0)))
    # Entra deprisa y se apaga como el eco de un tubo de escape.
    subida, cola = int(.35 * origen), int(1.45 * paso)
    t = np.arange(cola) / SR
    ventana = np.concatenate([.5 - .5 * np.cos(np.pi * np.arange(subida) / subida),
                              np.exp(-t / (.42 * paso / SR)) * (.5 + .5 * np.cos(np.pi * np.arange(cola) / cola))])
    y = np.zeros(int(DURACION * SR))
    disponibles = int((len(limpio) - cola - inicio) / origen / CILINDROS) - 1
    for i in range(round(DURACION * f)):
        vuelta = int((i // CILINDROS) * .618034 % 1 * disponibles)
        centro = int(inicio + (vuelta * CILINDROS + i % CILINDROS + 1) * origen)
        b = int(round(i * paso)) - subida
        np.add.at(y, (b + np.arange(len(ventana))) % len(y), limpio[centro - subida:centro + cola] * ventana)
    # Fuerza de cada explosión y sus armónicos, con lo que se aparta de ella.
    e = np.abs(np.fft.rfft(y)) ** 2 * 4 / len(y) ** 2
    c, w = DURACION * f, int(DURACION * f / 12)
    return np.sqrt([e[int(round(k * c)) - w:int(round(k * c)) + w + 1].sum() for k in ORDENES[EXPLOSION] / 3])


def timbres(x, fase, nota):
    """Amplitud de los órdenes y fuerza del aire a cada régimen."""
    medidas = {f: medir(x, fase, nota, f, *donde) for f, *donde in MEDIDAS}
    crudos = np.array([20 * np.log10(m[0] / m[0][5] + 1e-4) for m in medidas.values()])
    # Un orden que destaca en un solo régimen se oiría como un escalón.
    vecinos = np.pad(crudos, ((1, 1), (0, 0)), 'edge')
    suaves = vecinos[:-2] / 6 + vecinos[1:-1] * 2 / 3 + vecinos[2:] / 6
    tabla = dict(zip(medidas, suaves))
    base = MEDIDAS[0][0]
    for f in BAJOS:
        golpe = 20 * np.log10(separar(medidas[base][3], f) + 1e-9)
        tabla[f] = np.interp(ORDENES, ORDENES[EXPLOSION], golpe) - 28
        tabla[f][EXPLOSION] = golpe
        tabla[f] -= golpe.max()
    # Dos medios órdenes seguidos baten una vez por ciclo. Con el motor bajo
    # de vueltas son menos de 25 veces por segundo y se oye un gorgoteo.
    entre = np.ones(len(ORDENES), bool)
    entre[EXPLOSION] = False
    colores = {f: np.log(m[2][1] / m[0][5] ** 2) for f, m in medidas.items()}
    n = 2 * SR
    hz = np.fft.rfftfreq(n, 1 / SR)
    densidad = {f: np.interp(hz, medidas[f][2][0], colores[f]) for f in medidas}
    color = np.mean(list(densidad.values()), 0)
    ruido = aire(color, n)
    salida = {}
    for f in sorted(tabla):
        db = tabla[f].copy()
        if f in medidas:
            db[entre] -= np.interp(np.log(f), np.log([160, 200, 240]), [8, 4, 1.5])
        a = 10 ** (db / 20)
        t = np.arange(SR) / SR
        tono = sum(k * np.cos(2 * np.pi * o * f / 3 * t + i * i) for i, (k, o) in enumerate(zip(a, ORDENES)))
        if f in medidas:
            # Sólo cuenta el aire que se oye por encima de las notas.
            banda = (hz > 600) & (hz < 6000)
            soplo = np.sqrt(np.sum(np.exp(densidad[f][banda])) / 2) * .75
        else:
            soplo = .18 * rms(tono)
        medio = ruido[:SR] / rms(ruido) * soplo
        k = NIVEL / np.hypot(sonoridad(tono), sonoridad(medio))
        salida[f] = a * k, soplo * k
    return salida, medidas[280][1], ruido


def aire(color, n):
    """Ruido del escape con el color de la grabación y sin sus altibajos."""
    ancho = int(120 * n / SR) * 2 + 1
    ventana = np.hanning(ancho + 2)[1:-1]
    nivel = np.convolve(np.pad(color / 2, ancho // 2, 'edge'), ventana / ventana.sum(), 'valid')
    giro = np.exp(2j * np.pi * np.random.default_rng(1993).random(len(nivel)))
    # El ruido grave es estrecho y sube y baja despacio. También gorgotea.
    return filtrar(np.fft.irfft(np.exp(nivel) * giro, n), 700, 6500, .4)


def silbido(x):
    """El turbo a plena carga, afinado a una nota fija para el juego."""
    trozo, f = seguir_turbo(x, 23.2, 25.42, 8800, 11200, .02, 3)
    fase = np.cumsum(f) / SR
    # Llevar la nota a cero, dejar sólo lo que la rodea y subirla a la suya.
    banda = np.fft.fft(trozo * np.exp(-2j * np.pi * fase))
    ejes = np.fft.fftfreq(len(trozo), 1 / SR)
    banda = np.fft.ifft(banda * np.exp(-(ejes / 420) ** 4))
    largo, cruce = int(DURACION * SR), int(.35 * SR)
    ini = int(.35 * SR)
    linea = banda[ini:ini + largo + cruce]
    linea = linea / np.maximum(np.convolve(np.abs(linea), np.ones(4801) / 4801, 'same'), 1e-6)
    y = linea[:largo].copy()
    k = np.sin(np.linspace(0, np.pi / 2, cruce)) ** 2
    y[:cruce] = linea[:cruce] * k + linea[largo:largo + cruce] * (1 - k)
    return np.real(y * np.exp(2j * np.pi * SILBIDO * np.arange(largo) / SR))


def suelto(x, a, b, bajo, subida, bajada):
    """Un efecto que suena una vez."""
    margen = int(.05 * SR)
    y = filtrar(x[int(a * SR) - margen:int(b * SR) + margen], bajo)[margen:-margen]
    n = len(y)
    t = np.arange(n) / SR
    return y * np.clip(t / subida, 0, 1) * (.5 + .5 * np.cos(np.pi * np.clip((t - (n / SR - bajada)) / bajada, 0, 1)))


def claxon(x):
    """El ataque y un tramo que se repite mientras se mantiene pulsado."""
    # Las dos bocinas vuelven a coincidir tras 31.439 muestras.
    inicio, desde, largo = int(.215 * SR), 40800, 31439
    cruce = int(.08 * SR)
    y = x[inicio:desde + largo + int(.01 * SR)].copy()
    a, b = desde - inicio, desde - inicio + largo
    k = .5 - .5 * np.cos(np.pi * np.arange(cruce) / cruce)
    y[b - cruce:b] = y[b - cruce:b] * (1 - k) + y[a - cruce:a] * k
    y[b:] = y[a:a + len(y) - b]
    return filtrar(y, 120) * np.clip(np.arange(len(y)) / (.003 * SR), 0, 1), (a / SR, b / SR)


PASOS = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97,
         107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796,
         876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428,
         4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350,
         22385, 24623, 27086, 29794, 32767]
AJUSTE = [-1, -1, -1, -1, 2, 4, 6, 8]


def comprimir(y, continuo):
    """IMA ADPCM de cuatro bits. Un MP3 añade un silencio al principio que
    cambia con cada navegador, y los bucles dejarían de casar."""
    muestras = np.clip(np.round(y * 32767), -32768, 32767).astype(int)
    if len(muestras) % 2:
        muestras = muestras[:-1]

    def pasada(valor, indice):
        inicio, codigos, salida = (valor, indice), [], []
        for m in muestras:
            paso = PASOS[indice]
            d = m - valor
            c = 8 if d < 0 else 0
            d = abs(d)
            suma = paso >> 3
            for bit, parte in ((4, paso), (2, paso >> 1), (1, paso >> 2)):
                if d >= parte:
                    c |= bit
                    d -= parte
                    suma += parte
            valor = max(-32768, min(32767, valor - suma if c & 8 else valor + suma))
            indice = max(0, min(88, indice + AJUSTE[c & 7]))
            codigos.append(c)
            salida.append(valor)
        return inicio, (valor, indice), codigos, np.array(salida)
    estado = (int(muestras[0]), 20)
    inicio, final, codigos, salida = pasada(*estado)
    if continuo:
        # Empezar como termina, para que la repetición no dé un chasquido.
        inicio, final, codigos, salida = pasada(int(muestras[-1]), final[1])
    c = np.array(codigos, np.uint8)
    cabeza = np.array([inicio[0]], '<i2').tobytes() + bytes([inicio[1], 0])
    error = 20 * np.log10(rms(salida - muestras) / rms(muestras))
    return cabeza + (c[::2] | c[1::2] << 4).tobytes(), error


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('supra', type=Path)
    p.add_argument('valvula', type=Path)
    p.add_argument('claxon', type=Path)
    p.add_argument('--salida', type=Path, default=BASE)
    p.add_argument('--muestras', type=Path, help='carpeta para guardar cada clip en WAV')
    args = p.parse_args()

    x = leer(args.supra)
    fase, nota = seguir_motor(x)
    tabla, giros, ruido = timbres(filtrar(sin_silbidos(x), 28), fase, nota)
    piezas = []
    v = leer(args.valvula)
    bocina, repite = claxon(leer(args.claxon))
    for clave, valor, y in (('aire', 1, ruido), ('silbido', SILBIDO, silbido(x)),
                            ('descarga', 0, suelto(x, 25.47, 26.1, 2900, .012, .4)),
                            ('aleteo', 0, suelto(v, .9, 1.36, 1300, .01, .12)), ('claxon', 0, bocina)):
        piezas.append((clave, valor, y * .92 / np.abs(y).max()))

    datos, filas = b'', []
    for clave, valor, y in piezas:
        bytes_, error = comprimir(y, valor > 0)
        filas.append(f"  {clave}:[{len(datos)},{len(bytes_)},{valor}]")
        datos += bytes_
        print(f'{clave} · {len(y) / SR:.2f} s · {len(bytes_)} bytes · pérdida {error:.0f} dB')
        if args.muestras:
            args.muestras.mkdir(parents=True, exist_ok=True)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                            str(args.muestras / (clave + '.wav'))], input=y.astype('<f4').tobytes(), check=True)
    (args.salida / 'assets/motor.bin').write_bytes(datos)
    soplo = {f: r / (rms(ruido) * .92 / np.abs(ruido).max()) for f, (_, r) in tabla.items()}
    lineas = [f"  {f * 20}:[{','.join(str(round(k * 1e4)) for k in a)}]" for f, (a, _) in tabla.items()]
    soplos = ','.join(f'{f * 20}:{k:.3f}' for f, k in soplo.items()).replace(':0.', ':.')
    fases = ','.join(str(round(g / (2 * np.pi) * 512) % 512) for g in giros)
    (args.salida / 'src/motor-banco.js').write_text(
        '// Generado por tools/motor.py. Posición, bytes y nota en Hz del silbido. El\n'
        '// aire se repite sin nota y los efectos que suenan una vez llevan un cero.\n'
        f'export const frecuencia={SR}\n'
        'export const piezas={\n' + ',\n'.join(filas) + '\n}\n'
        '// Tramo del claxon que se repite, en segundos.\n'
        f'export const claxon=[{repite[0]:.6f},{repite[1]:.6f}]\n'
        '// Amplitud de cada medio orden del cigüeñal, en diezmilésimas, a cada\n'
        '// régimen en rpm. Las fases, en partes de 512, valen para todos.\n'
        'export const timbres={\n' + ',\n'.join(lineas) + '\n}\n'
        f'export const fases=[{fases}]\n'
        '// Volumen del aire del escape a cada régimen.\n'
        f'export const soplos={{{soplos}}}\n', encoding='utf-8', newline='\n')
    print(f'assets/motor.bin · {len(datos) / 1024:.0f} KB')


if __name__ == '__main__':
    main()
