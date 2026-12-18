#!/usr/bin/env python3
"""Cronometra una partida real de Chromium, sin añadir dependencias al juego."""
import argparse
import json
import shutil
from playwright.sync_api import sync_playwright

INIT = """
{
  const log = window.muestra = {etapas:[], tareas:[], fotogramas:[]}
  const elapsed = () => Math.round(performance.now())
  // Count completed game renders, including on screens where several
  // requestAnimationFrame callbacks go by between two draws.
  let previous=0
  function presented(){
    const now=performance.now()
    if(!log.listo || now-log.listo>8000)return
    if(previous)log.fotogramas.push(now-previous)
    previous=now
  }
  const software = CanvasRenderingContext2D.prototype, copy=software.putImageData
  software.putImageData = function(...args){
    copy.apply(this,args)
    if(this.canvas.id==='planB')presented()
  }
  if(window.WebGL2RenderingContext){
    const gpu=WebGL2RenderingContext.prototype, bind=gpu.bindFramebuffer, draw=gpu.drawArrays
    let screen=true
    gpu.bindFramebuffer=function(target,buffer){
      bind.call(this,target,buffer)
      if(this.canvas.id==='scene' && target!==this.READ_FRAMEBUFFER)screen=!buffer
    }
    gpu.drawArrays=function(...args){
      draw.apply(this,args)
      if(this.canvas.id==='scene' && screen)presented()
    }
  }
  const observer = new MutationObserver(() => {
    const loader = document.getElementById('loading')
    if(!loader) return
    const text = document.getElementById('loadingNote')?.textContent
    if(text && text !== log.etapas.at(-1)?.[0])log.etapas.push([text,elapsed()])
    if(loader.hidden){
      observer.disconnect()
      log.listo = elapsed()
      log.software = !document.getElementById('planB').hidden
    }
  })
  observer.observe(document,{subtree:true, childList:true, attributes:true, attributeFilter:['hidden']})
  new PerformanceObserver(list => {
    for(const entry of list.getEntries())log.tareas.push([Math.round(entry.startTime),Math.round(entry.duration)])
  }).observe({type:'longtask',buffered:true})
}
"""

REPORT = """
()=>{
  const log=window.muestra
  const files=performance.getEntriesByType('resource').concat(performance.getEntriesByType('navigation'))
    .filter(r=>r.name.startsWith('http') && r.startTime<log.listo)
  const frames=log.fotogramas.sort((a,b)=>a-b)
  return {
    ms:log.listo,
    bytes:files.reduce((t,r)=>t+r.transferSize,0),
    solicitudes:files.filter(r=>r.transferSize>0).length,
    recursos:files.length,
    tarea_ms:Math.max(...log.tareas.filter(r=>r[0]<log.listo).map(r=>r[1]),0),
    motor:log.software?'CPU':'WebGL',
    fps:Math.round(1000*frames.length / frames.reduce((t,n)=>t+n,0)),
    p95_ms:Math.round(frames[Math.floor(frames.length*.95)]),
    ...window.detalle?{...log,fotogramas:undefined,recursosIniciales:files.map(r=>[r.name.split('/').pop(),
      r.transferSize, Math.round(r.startTime),Math.round(r.responseEnd)])}:{}
  }
}
"""

def sample(ctx, args, warm):
    page = ctx.new_page()
    failures = []
    page.on('pageerror', lambda e: failures.append(str(e)))
    page.on('response', lambda r: failures.append(str(r.status)+' '+r.url) if r.status >= 400 else None)
    page.add_init_script(INIT)
    cdp = ctx.new_cdp_session(page)
    if args.mbps:
        cdp.send('Network.enable')
        cdp.send('Network.emulateNetworkConditions', {
            'offline':False, 'latency':args.latencia,
            'downloadThroughput':args.mbps*125000, 'uploadThroughput':500000
        })
    page.goto(args.url, timeout=180000, wait_until='commit')
    page.wait_for_function('window.muestra?.listo > 0',timeout=180000)
    if args.detalle:
        page.evaluate('window.detalle=true')
    page.wait_for_timeout(3350)
    assert 'Carrefour' in page.inner_text('#street'), page.inner_text('#street')
    report=page.evaluate(REPORT)
    page.evaluate("""() => new Promise(resolve=>{
      const start=performance.now()
      document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM',key:'m',bubbles:true}))
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        window.mapa_ms = Math.round(performance.now()-start)
        resolve()
      }))
    })""")
    if page.is_visible('#map'):
        report['mapa_ms']=page.evaluate('window.mapa_ms')
    cdp.send('HeapProfiler.collectGarbage')
    heap = cdp.send('Runtime.getHeapUsage')
    report['js_mib']=round(heap['usedSize']/1048576,1)
    report['buffers_mib']=round(heap.get('backingStorageSize',0)/1048576,1)
    report.update(movil=args.movil, cache=warm, mbps=args.mbps)
    if failures:
        raise RuntimeError(failures)
    page.close()
    print(json.dumps(report,ensure_ascii=False),flush=True)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url')
    parser.add_argument('--movil',action='store_true')
    parser.add_argument('--detalle',action='store_true')
    parser.add_argument('--repetir',default=1,type=int)
    parser.add_argument('--cache',action='store_true')
    parser.add_argument('--mbps',type=float,default=0)
    parser.add_argument('--latencia',type=int,default=40)
    parser.add_argument('--chromium',default=shutil.which('chromium'))
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium,headless=True,chromium_sandbox=True,
            args=['--disable-dev-shm-usage','--mute-audio'])
        for _ in range(args.repetir):
            ctx=browser.new_context(viewport={'width':390,'height':844} if args.movil else {'width':1280,'height':720},
                                    has_touch=args.movil)
            sample(ctx,args,False)
            if args.cache:
                sample(ctx,args,True)
            ctx.close()
        browser.close()

if __name__ == '__main__':
    main()
