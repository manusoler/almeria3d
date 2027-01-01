// Comparar todos los niveles de la misma ortofoto del IGN en el mismo
// navegador antes y después de un corte y de alternar los dos planos.
// La lectura de píxeles añade trabajo. Excluir esta prueba de los FPS.
import assert from 'node:assert/strict'
import { M } from '../src/mesh.js'
import { instrumentar, navegador } from './navegador.mjs'

const cpu=process.argv.includes('--cpu')
function probe(){
  window.mosaico={
    get quiet(){return !busy && !world.pending && !recovery.paused},
    get restored(){return recovery.losses===1 && !recovery.paused},
    get visible(){return !!world.horizon.images && world.horizon.images===atlas.aerial},
    get engine(){return renderer},
    async open(){
      show('map')
      await openWebView(atlas,true)
      show('')
      if(!atlas.aerial)throw Error('Falta la ortofoto del plano incluido')
    },
    switch(local){return activate(local?fallbackMap():originalMap)}
  }
}
async function check(material){
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  async function until(fn){
    const t=performance.now()
    while(!fn()){
      if(performance.now()-t>120000)throw Error('Tiempo agotado al cambiar de escena')
      await wait(100)
    }
  }
  const r=mosaico.engine,g=r.gl
  const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),
    x=>x.toString(16).padStart(2,'0')).join('')
  const bytes=()=>g?r.resources().ortho||0:(r.maps[material]||[]).reduce((sum,x)=>sum+x.byteLength,0)
  async function layers(){
    await until(()=>mosaico.visible && mosaico.quiet)
    if(!bytes())throw Error('La ortofoto está activa pero no se contabiliza su memoria')
    if(!g)return Promise.all(r.maps[material].map(hash))
    const result=[],target=g.createFramebuffer()
    try{
      let [w,h]=r.orthoSize()
      for(let i=0;;i++){
        const old=g.getParameter(g.FRAMEBUFFER_BINDING),data=new Uint8Array(w*h*4)
        try{
          g.bindFramebuffer(g.FRAMEBUFFER,target)
          g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,r.ortho,i)
          if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Destino incompleto')
          g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,data)
          if(g.getError()!==g.NO_ERROR)throw Error('Lectura de la ortofoto incompleta')
        }finally{g.bindFramebuffer(g.FRAMEBUFFER,old)}
        result.push(await hash(data))
        if(w===1 && h===1)break
        w=Math.max(1,w>>1);h=Math.max(1,h>>1)
      }
    }finally{g.deleteFramebuffer(target)}
    return result
  }
  const first=await layers(),size=bytes()
  // El motor por software lee desde 2048 × 2048 hasta 32 × 32.
  // WebGL recorre la cadena completa hasta 1 × 1: desde 1536 × 1024 con
  // el atlas ligero o en Estable y desde 3072 × 2048 con el normal.
  if(first.length!==(g?1+Math.floor(Math.log2(r.orthoSize()[0])):7))throw Error('Niveles incompletos de la ortofoto')
  async function same(when=''){
    // Las fotos se redecodifican y la textura se rehace por cuadrantes:
    // esperar hasta cinco segundos a que vuelva completa.
    let now=await layers()
    for(let i=0;i<20 && JSON.stringify(first)!==JSON.stringify(now);i++){await wait(250);now=await layers()}
    if(JSON.stringify(first)!==JSON.stringify(now))throw Error('Ha cambiado un nivel de la ortofoto '+when+': '+now.map((v,i)=>v===first[i]?'=':'x').join(''))
    if(size!==bytes())throw Error('Ha cambiado la reserva de la ortofoto')
  }
  if(g){
    const ext=g.getExtension('WEBGL_lose_context')
    if(!ext)throw Error('Falta WEBGL_lose_context')
    await new Promise(resolve=>{
      g.canvas.addEventListener('webglcontextlost',resolve,{once:true})
      ext.loseContext()
    })
    await wait(600)
    ext.restoreContext()
    await until(()=>mosaico.restored)
    // Las fotos se vuelven a decodificar antes de rehacer la textura.
    await until(()=>bytes()===size).catch(()=>{throw Error('La ortofoto no vuelve tras recuperar el contexto')})
    await same('tras recuperar el contexto')
  }
  if(!await mosaico.switch(true))throw Error('No se pudo abrir el plano aproximado')
  await until(()=>mosaico.quiet)
  const local=bytes()
  if(mosaico.visible || local)throw Error('Queda la ortofoto anterior en el motor')
  if(!await mosaico.switch(false))throw Error('No se pudo volver al callejero incluido')
  await until(()=>bytes()===size).catch(()=>{throw Error('La ortofoto no vuelve al regresar al callejero')})
  await same('al volver al callejero')
  return {motor:g?'WebGL 2':'software',bytes:size,aproximado:local,niveles:first.length,
    firma:await hash(new TextEncoder().encode(first.join('')))}
}

const script=await instrumentar(probe)
if(process.argv.includes('--sonda')){
  process.stdout.write(script+'\nwindow.comprobarMosaico=()=>('+check.toString()+')('+M.ortho+');')
}else await navegador(async({origin,page,errors,navigations})=>{
  await page.evaluateOnNewDocument(()=>{
    localStorage.setItem('almeria.ajustes.v2',JSON.stringify({traffic:true,pacing:'eco',quality:'0',
      tutorial:true,hour:17,cycle:false,sound:false,aerial:false}))
  })
  await page.goto(origin+'/?real&offline&ligero&lugar=2&coche&'+(cpu?'cpu':'webgl'))
  await page.waitForSelector('#loading[hidden]')
  await page.waitForFunction(()=>mosaico.quiet)
  await page.evaluate(()=>mosaico.open())
  await page.setOfflineMode(true)
  const result=await page.evaluate(check,M.ortho)
  assert.ok(result.bytes>0)
  assert.equal(result.motor,cpu?'software':'WebGL 2')
  assert.equal(result.niveles,cpu?7:11)
  // 1536 × 1024 con sus once niveles, frente a 33.554.428 bytes con el atlas normal.
  if(!cpu)assert.equal(result.bytes,8388604)
  assert.equal(navigations.length,1)
  assert.deepEqual(errors,[])
  console.log(JSON.stringify(result))
},{script})
