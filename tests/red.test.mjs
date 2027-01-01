import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { DownloadError, download } from '../src/red.js'
import { mergeSettings } from '../src/data.js'

async function served(handler,run){
  let count=0
  const server=createServer((req,res)=>handler(res,++count))
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  try{return await run('http://127.0.0.1:'+server.address().port+'/',()=>count)}
  finally{server.closeAllConnections();server.close()}
}
const text=buf=>new TextDecoder().decode(buf)

test('Una descarga cortada o un error pasajero del servidor se repite',()=>served((res,n)=>{
  if(n===1)res.destroy()
  else if(n===2){res.writeHead(503);res.end()}
  else res.end('Almería')
},async (url,count)=>{
  const retries=[]
  assert.equal(text(await download(url,{wait:1,retrying:n=>retries.push(n)})),'Almería')
  assert.equal(count(),3)
  assert.deepEqual(retries,[1,2])
}))
test('Un archivo que no existe falla sin insistir',()=>served(res=>{res.writeHead(404);res.end()},async (url,count)=>{
  await assert.rejects(download(url,{wait:1}),DownloadError)
  assert.equal(count(),1)
}))
test('El plazo corta una descarga detenida y respeta una lenta que avanza',async ()=>{
  await served(res=>{res.write('a')},async (url,count)=>{
    await assert.rejects(download(url,{wait:1,tries:2,quiet:80}),DownloadError)
    assert.equal(count(),2)
  })
  await served(async res=>{
    for(const c of 'despacio'){res.write(c);await new Promise(r=>setTimeout(r,40))}
    res.end()
  },async url=>assert.equal(text(await download(url,{tries:1,quiet:200})),'despacio'))
})
test('Dos pestañas suman sus lugares y rutas y no se pisan los ajustes',()=>{
  const known={found:[30],color:0,hour:17,traffic:true}
  const disk={found:[30,3,5,7],tours:[7],color:0,hour:17,traffic:false}
  const mine={found:[30,15],color:4,hour:17,traffic:true}
  assert.deepEqual(mergeSettings(disk,known,mine),{found:[30,3,5,7,15],tours:[7],color:4,hour:17,traffic:false})
  assert.deepEqual(mergeSettings({},known,mine),mine)
  // Un ajuste retirado no vuelve desde el disco.
  assert.deepEqual(mergeSettings({met:1,color:2},{met:1,color:2},{color:2}),{color:2})
})
test('Las descargas esperan turno sin gastar su plazo ni bloquearse tras un fallo',async ()=>{
  let open=0,most=0
  await served(async res=>{
    most=Math.max(most,++open)
    await new Promise(r=>setTimeout(r,100))
    open--
    res.end('x')
  },async (url,count)=>{
    const all=await Promise.all(Array.from({length:14},()=>download(url,{tries:1,quiet:190})))
    assert.equal(all.length,14)
    assert.equal(count(),14)
    assert.equal(most,5)
  })
  await served(res=>{res.writeHead(404);res.end()},async url=>{
    const all=await Promise.allSettled(Array.from({length:12},()=>download(url)))
    assert.ok(all.every(r=>r.reason instanceof DownloadError))
  })
})
test('Con HTTP/2 o HTTP/3 se piden más archivos a la vez',async ()=>{
  const {lanesFor}=await import('../src/red.js')
  assert.deepEqual(['h2','h3','h3-29','http/1.1','',undefined].map(lanesFor),[12,12,12,5,5,5])
  // El módulo lee el protocolo de la página al cargarse.
  const entries=performance.getEntriesByType
  performance.getEntriesByType=kind=>kind==='navigation'?[{nextHopProtocol:'h2'}]:[]
  let red
  try{red=await import('../src/red.js?h2')}
  finally{performance.getEntriesByType=entries}
  assert.equal(red.lanes,12)
  let open=0,most=0
  await served(async res=>{
    most=Math.max(most,++open)
    await new Promise(r=>setTimeout(r,100))
    open--
    res.end('x')
  },async url=>{
    await Promise.all(Array.from({length:30},()=>red.download(url,{tries:1,quiet:190})))
    assert.equal(most,12)
  })
})
test('Una respuesta que aún no ha empezado no caduca mientras llegan las demás',()=>served(async (res,n)=>{
  // La segunda espera callada a que la primera termine de llegar.
  if(n===1)for(let i=0;i<8;i++){res.write('a');await new Promise(r=>setTimeout(r,40))}
  else await new Promise(r=>setTimeout(r,280))
  res.end('b')
},async url=>{
  const all=await Promise.all([download(url,{tries:1,quiet:150}),download(url,{tries:1,quiet:150})])
  assert.deepEqual(all.map(text).sort(),['aaaaaaaab','b'])
}))
