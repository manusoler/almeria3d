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
let stage=0
function enter(){
  for(const name of ['keydown','keyup'])
    document.body.dispatchEvent(new KeyboardEvent(name,{code:'KeyF',key:'f',bubbles:true}))
}
function drive(){
  if(stage===0 && paseo.quiet){paseo.visit();stage=1;return}
  if(stage===1 && paseo.quiet){paseo.prepare(true);paseo.walk();stage=2;return}
  if(stage===2 && paseo.beside){enter();stage=3;return}
  if(stage===3 && paseo.menu==='choices'){enter();return}
  if(stage===3 && paseo.ready){paseo.start(false);stage=4;return}
  if(stage!==4)return false
  // Cortar ya en marcha, al entrar en el Paseo y antes del cruce central.
  if(!cpu && cut<2)return paseo.z>[-145,-40][cut]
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
  const timer=setInterval(()=>{
    if(!loading.hidden){
      if(loading.querySelector('[role=alert]'))fail(document.getElementById('loadingNote').textContent)
      return
    }
    if(cpu!==canvas.hidden)return fail('Motor distinto al solicitado')
    if(frames<10 || returns<cut)return
    if(route && !drive())return
    if(!cpu && cut<2){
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
    const trip=route && paseo.finish()
    if(route && (!trip.active || trip.walked<20 || trip.meters<290 || trip.meters>330))
      return fail('El vehículo no completó la salida de la plaza')
    if(!cpu && (losses!==2 || returns!==2 || canvas.getContext('webgl2').getError()))
      return fail('WebGL no se recuperó limpiamente')
    document.getElementById('pauseBtn').click()
    const detail=document.getElementById('diagnostic')
    detail.addEventListener('toggle',()=>{
      const d=JSON.parse(document.getElementById('reportText').value).actual
      if(d.pérdidas!==cut || d.recuperaciones!==cut || !d.mallasMiB || !d.texturasMiB ||
        !cpu && (d.gráficos!=='stable' || d.capasPx!==256))return fail('Diagnóstico inesperado')
      send({fin:true,motor:d.motor,versión:d.versión,recuperaciones:cut,mallasMiB:d.mallasMiB,texturasMiB:d.texturasMiB,
        aPieMetros:trip?.walked,enCocheMetros:trip?.meters})
    },{once:true})
    detail.open=true
  },200)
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

    def message(_, result):
        nonlocal success, started
        event = json.loads(result.get_js_value().to_string())
        print(event, flush=True)
        if event.get('inicio') and not started:
            started = True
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
    GLib.timeout_add_seconds(240, Gtk.main_quit)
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
    flags = parser.parse_args()
    dist = Path(__file__).resolve().parents[1] / 'dist'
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
            mode = 'cpu&estable' if flags.cpu else 'webgl'
            start = 'prueba-paseo' if flags.paseo else 'lugar=2&coche'
            address = f'http://127.0.0.1:{server.server_port}/?offline&ligero&{start}&{plan}&{mode}'
            ok = check(address)
        finally:
            server.shutdown()
            thread.join()
    raise SystemExit(0 if ok else 1)
