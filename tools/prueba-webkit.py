"""Prueba opcional de la web compilada en WebKitGTK 4.1 sobre Linux."""

import argparse
import functools
from http.server import HTTPServer, SimpleHTTPRequestHandler
import json
from pathlib import Path
import subprocess
import threading

import gi

gi.require_version('WebKit2', '4.1')
gi.require_version('Gtk', '3.0')
from gi.repository import GLib, Gtk, WebKit2 as WK


# Contar presentaciones del juego, incluso cuando requestAnimationFrame
# continúa activo mientras el contexto está perdido.
SCRIPT = r"""
const send=data=>window.webkit.messageHandlers.prueba.postMessage(JSON.stringify(data))
const fail=motivo=>send({error:motivo})
window.addEventListener('error',e=>fail(e.message||'Error de script'))
window.addEventListener('unhandledrejection',e=>fail(String(e.reason)))
localStorage.setItem('almeria.ajustes.v2',JSON.stringify({
  traffic:true,tutorial:true,sound:false,quality:'auto',pacing:'eco',hour:17,cycle:false
}))
const cpu=location.search.includes('&cpu')
const route=location.search.includes('&prueba-paseo')
const hide=location.search.includes('&ocultar')
const capture=location.search.includes('&captura')
const interruptions=cpu || location.search.includes('&continuo')?0:2
let returning=false,hiddenAt,returned=false,hiddenMeshes
document.addEventListener('visibilitychange',()=>{
  if(!returning)return
  if(document.hidden)hiddenAt={time:paseo.time,z:paseo.z,meshes:paseo.meshMiB}
  else if(hiddenAt){
    returned=true
    hiddenMeshes=[hiddenAt.meshes,paseo.meshMiB]
  }
})
let stage=0,stopped=null
function follow(){
  const s=paseo.stage()
  if(!stopped || Math.hypot(s.x-stopped.x,s.z-stopped.z)>.5)
    stopped={time:paseo.time,x:s.x,z:s.z}
  // No confundir un coche detenido detrás de un obstáculo con un
  // bloqueo del navegador. La espera se mide en tiempo de simulación.
  if(paseo.time-stopped.time>15){
    send({error:'La maniobra no avanza',coche:s})
    return false
  }
  return true
}
function enter(){
  for(const name of ['keydown','keyup'])
    document.body.dispatchEvent(new KeyboardEvent(name,{code:'KeyF',key:'f',bubbles:true}))
}
function drive(){
  if(stage===0 && paseo.quiet){paseo.visit();stage=1;return}
  if(stage===1 && paseo.quiet){
    paseo.prepare(true)
    send({trayecto:true})
    if(capture)paseo.record()
    paseo.walk()
    stage=2
    return
  }
  if(stage===2 && paseo.beside){enter();stage=3;return}
  if(stage===3 && paseo.menu==='choices'){enter();return}
  if(stage===3 && paseo.ready){paseo.start(false);stage=4;return}
  if(stage!==4 || !follow())return false
  if(hide && !returned && paseo.z>-110){
    if(!returning){
      returning=true
      send({ocultar:true})
      setTimeout(()=>{if(!returned)fail('WebKit no recibió el cambio de visibilidad')},12000)
    }
    return false
  }
  if(returning){
    if(paseo.menu!=='pause' || paseo.time!==hiddenAt.time || paseo.z!==hiddenAt.z)
      return fail('El juego avanzó al ocultar la ventana')
    if(hiddenMeshes[1]>hiddenMeshes[0])return fail('Creció la geometría con la ventana oculta')
    returning=false
    document.querySelector('#pause .primary[data-action=resume]').click()
    return false
  }
  // Cortar ya en marcha, al entrar en el Paseo y antes del cruce central.
  if(cut<interruptions)return paseo.z>[-145,-40][cut]
  return paseo.arrived
}
let frames=0,losses=0,returns=0,cut=0
const proto=cpu?CanvasRenderingContext2D.prototype:globalThis.WebGL2RenderingContext?.prototype
if(!proto)throw Error('Falta el motor solicitado')
const name=cpu?'putImageData':'drawArrays'
const original=proto[name]
proto[name]=function(...args){
  if(this.canvas.id===(cpu?'planB':'scene'))frames++
  return original.apply(this,args)
}
window.addEventListener('webglcontextrestored',()=>returns++,true)
window.addEventListener('load',()=>{
  send({inicio:true})
  const canvas=document.getElementById('scene'),loading=document.getElementById('loading')
  // Dejar constancia del último tramo alcanzado si el motor deja de
  // presentar fotogramas o se agota el tiempo de la prueba.
  const progress=route && setInterval(()=>{
    if(stage)send({tramo:stage,cortes:cut,devueltos:returns,presentaciones:frames,
      tiempo:paseo.time,coche:paseo.stage(),cargando:!loading.hidden})
  },15000)
  const timer=setInterval(async ()=>{
    if(!loading.hidden){
      if(loading.querySelector('[role=alert]'))fail(document.getElementById('loadingNote').textContent)
      return
    }
    if(cpu!==canvas.hidden)return fail('Motor distinto al solicitado')
    if(frames<10 || returns<cut)return
    if(route && !drive())return
    if(cut<interruptions){
      const ext=canvas.getContext('webgl2').getExtension('WEBGL_lose_context')
      if(!ext)return fail('Falta WEBGL_lose_context')
      cut++
      canvas.addEventListener('webglcontextlost',event=>{
        losses++
        frames=0
        const time=route && paseo.time
        setTimeout(()=>{
          if(!event.defaultPrevented || loading.hidden || frames)return fail('El juego no se detuvo')
          if(route && time!==paseo.time)return fail('La simulación avanzó durante el corte')
          ext.restoreContext()
        },750)
      },{once:true})
      return ext.loseContext()
    }
    clearInterval(timer)
    clearInterval(progress)
    const trip=route?paseo.finish():null
    const bytes=capture?await paseo.stop():0
    if(capture && !bytes)return fail('No se generó vídeo')
    if(route && (!trip.active || trip.walked<20 || trip.meters<290 || trip.meters>330))
      return fail('El vehículo no completó la salida de la plaza')
    if(hide && !returned)return fail('Falta la pausa en segundo plano')
    if(!cpu && (losses!==interruptions || returns!==interruptions || canvas.getContext('webgl2').getError()))
      return fail('WebGL no se recuperó limpiamente')
    document.getElementById('pauseBtn').click()
    const detail=document.getElementById('diagnostic')
    detail.addEventListener('toggle',()=>{
      const d=JSON.parse(document.getElementById('reportText').value).actual
      if(d.pérdidas!==cut || d.recuperaciones!==cut || !d.mallasMiB || !d.texturasMiB ||
        interruptions && (d.gráficos!=='stable' || d.capasPx!==256))return fail('Diagnóstico inesperado')
      send({fin:true,motor:d.motor,versión:d.versión,recuperaciones:cut,mallasMiB:d.mallasMiB,texturasMiB:d.texturasMiB,
        aPieMetros:trip?.walked,enCocheMetros:trip?.meters,regreso:returned,mallasAlOcultarYVolverMiB:hiddenMeshes,captura:capture,
        modo:d.gráficos,bytesVídeoDescartados:bytes,...trip?.performanceStats})
    },{once:true})
    detail.open=true
  },200)
})
"""


MOSAIC = r"""
const send=data=>window.webkit.messageHandlers.prueba.postMessage(JSON.stringify(data))
const fail=motivo=>send({error:motivo})
window.addEventListener('error',e=>fail(e.message||'Error de script'))
window.addEventListener('unhandledrejection',e=>fail(String(e.reason)))
localStorage.setItem('almeria.ajustes.v2',JSON.stringify({traffic:true,pacing:'eco',quality:'0',
  tutorial:true,hour:17,cycle:false,sound:false,aerial:false}))
send({inicio:true})
window.addEventListener('load',()=>{
  const ready=setInterval(async()=>{
    if(!document.getElementById('loading')?.hidden || !window.mosaico?.quiet)return
    clearInterval(ready)
    await mosaico.open()
    const result=await comprobarMosaico()
    if(result.motor!==(location.search.includes('&cpu')?'software':'WebGL 2'))return fail('Motor equivocado')
    send({fin:true,...result})
  },150)
})
"""


class Local(SimpleHTTPRequestHandler):
    probe = None

    def do_GET(self):
        if self.probe and self.path.startswith('/recursos/juego-'):
            self.send_response(200)
            self.send_header('Content-Type', 'text/javascript; charset=utf-8')
            self.send_header('Content-Length', str(len(self.probe)))
            self.end_headers()
            self.wfile.write(self.probe)
            return
        super().do_GET()

    def log_message(self, fmt, *args):
        if self.command == 'GET' and not self.path.startswith('/recursos/'):
            print(fmt % args, flush=True)


def check(url):
    success = False
    started = False
    hidden = False

    def reopen():
        window.show_all()
        view.grab_focus()
        return False

    def message(_, result):
        nonlocal success, started, hidden
        event = json.loads(result.get_js_value().to_string())
        print(event, flush=True)
        if event.get('inicio') and not started:
            started = True
            return
        if started and (event.get('trayecto') or event.get('tramo')):
            return
        if started and event.get('ocultar') and not hidden:
            hidden = True
            window.hide()
            GLib.timeout_add(1800, reopen)
            return
        success = started and event.get('fin') is True
        Gtk.main_quit()

    manager = WK.UserContentManager()
    manager.register_script_message_handler('prueba')
    manager.connect('script-message-received::prueba', message)
    manager.add_script(WK.UserScript.new(SCRIPT, WK.UserContentInjectedFrames.TOP_FRAME,
                                         WK.UserScriptInjectionTime.START, None, None))
    view = WK.WebView(is_ephemeral=True, user_content_manager=manager)
    view.get_settings().set_enable_webgl(True)
    view.get_settings().set_hardware_acceleration_policy(WK.HardwareAccelerationPolicy.ALWAYS)
    view.connect('web-process-terminated', lambda *_: Gtk.main_quit())
    view.connect('load-failed', lambda *_: Gtk.main_quit())
    window = Gtk.Window()
    window.set_default_size(844, 390)
    window.add(view)
    window.show_all()
    GLib.timeout_add_seconds(300, Gtk.main_quit)
    view.load_uri(url)
    try:
        Gtk.main()
    finally:
        window.destroy()
    return success


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cpu', action='store_true')
    parser.add_argument('--local', action='store_true')
    parser.add_argument('--paseo', action='store_true', help='Acercarse al coche desde la plaza y conducir por el Paseo')
    parser.add_argument('--ocultar', action='store_true', help='Ocultar la ventana al conducir y volver a jugar')
    parser.add_argument('--captura', action='store_true', help='Codificar y descartar vídeo del lienzo WebGL')
    parser.add_argument('--continuo', action='store_true', help='Conducir sin forzar pérdidas de contexto')
    parser.add_argument('--estable', action='store_true', help='Empezar con el perfil Estable')
    parser.add_argument('--ortofoto', action='store_true', help='Comparar los niveles y cambiar de plano')
    flags = parser.parse_args()
    if (flags.captura or flags.continuo) and (flags.cpu or not flags.paseo):
        parser.error('La captura y la conducción continua requieren --paseo con WebGL.')
    if flags.ocultar and not flags.paseo:
        parser.error('Añade --paseo para ocultar la ventana durante el trayecto.')
    dist = Path(__file__).resolve().parents[1] / 'dist'
    if flags.ortofoto:
        if flags.local or flags.paseo or flags.estable:
            parser.error('La prueba de ortofoto usa el plano incluido y el perfil Fluido.')
        SCRIPT = MOSAIC
        args = ['node', 'tools/prueba-ortofoto.mjs', '--sonda']
        Local.probe = subprocess.check_output(args, cwd=dist.parent)
    if flags.paseo:
        if flags.local:
            parser.error('El recorrido a pie y en coche requiere el plano incluido.')
        Local.probe = subprocess.check_output(['node', 'tools/medir-purchena.mjs', '--sonda'], cwd=dist.parent)
    handler = functools.partial(Local, directory=str(dist))
    print('WebKitGTK', WK.get_major_version(), WK.get_minor_version(), WK.get_micro_version(), flush=True)
    with HTTPServer(('127.0.0.1', 0), handler) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            plan = 'local' if flags.local else 'real'
            mode = 'cpu' if flags.cpu else 'webgl'
            if (flags.cpu and not flags.ortofoto) or flags.estable:
                mode += '&estable'
            start = 'prueba-paseo' if flags.paseo else 'lugar=2&coche'
            address = f'http://127.0.0.1:{server.server_port}/?offline&ligero&{start}&{plan}&{mode}'
            for name in ('ocultar', 'captura', 'continuo'):
                if getattr(flags, name):
                    address += f'&{name}'
            ok = check(address)
        finally:
            server.shutdown()
            thread.join()
    raise SystemExit(0 if ok else 1)
