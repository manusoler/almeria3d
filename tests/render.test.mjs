import test from 'node:test'
import assert from 'node:assert/strict'
import { Writable } from 'node:stream'
import { finished } from 'node:stream/promises'
import { Mesh, M, STRIDE } from '../src/mesh.js'
import { SoftwareRenderer } from '../src/software.js'
import { PlayerCar } from '../src/car.js'
import { People, playerAppearance } from '../src/people.js'
import { TrafficView } from '../src/traffic.js'
import { Showroom } from '../src/showroom.js'
import { catalogue } from '../src/body-spec.js'
import { registration } from '../src/fleet.js'
import { newDriver } from '../src/simulation.js'
import { serve } from '../tools/server.mjs'
import { Sound } from '../src/audio.js'
import { activityEntry } from '../src/actividades.js'
import { readSetting, saveSetting } from '../src/data.js'

function cpu(){
  const ctx={
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData(img){this.image=img}
  }
  const renderer=new SoftwareRenderer({getContext:()=>ctx},{
    layers:[],size:1024,
    sky:{width:12,height:8,bytes:new Uint8Array(12*8*4).fill(210)},
    decal:{bytes:new Uint8Array(1024*1024*4).fill(255)}
  },1)
  renderer.resize(160,90)
  return renderer
}
const driver=newDriver()
const cam={eye:[0,0,0],target:[0,0,-1],fov:1.04}
const quad=(r,depth,color)=>{
  const m=new Mesh(2)
  m.quad([-1,-1,depth],[1,-1,depth],[1,1,depth],[-1,1,depth],color)
  return {mesh:r.upload(m)}
}
test('Software path shades and depth-tests overlapping surfaces in either submission order',()=>{
  const r=cpu()
  const red=quad(r,-2,0xff1212),blue=quad(r,-4,0x1515ff)
  const center=45*160+80
  for(const order of [[blue,red],[red,blue]]){
    r.render(order,cam,driver,2,13)
    assert.equal(r.triangles,4)
    assert.equal(r.z[center],.5)
    assert.ok(r.ctx.image.data[center*4]>r.ctx.image.data[center*4+2])
    assert.equal(r.z[0],0)
  }
  const day=r.buf[0]
  r.render([blue],cam,driver,5,23)
  assert.equal(r.z[center],.25)
  assert.notEqual(r.buf[0],day)
  assert.ok(r.buf.every(c=>c>>>24===255))
})
test('Software path clips a triangle at the camera and can update the rear view independently',()=>{
  const r=cpu()
  const m=new Mesh()
  m.tri([-.47,-.82,-1],[.65,-.79,-1],[0,.3,.04],0x18ff19)
  const mesh=r.upload(m)
  r.render([{mesh}],cam,driver,1,16)
  assert.ok(r.z.some(d=>d>0))
  assert.ok(r.z.every(d=>Number.isFinite(d) && d>=0 && d<=1/.115+.01))
  const car=quad(r,-2,0xff0000)
  const behind=quad(r,5,0x0000ff)
  r.setNavigation({bytes:new Uint8Array(256*256*4)})
  for(const t of [3,5]){
    r.render([{...car,ownCar:true},behind],{...cam,inside:true},driver,t,15)
    assert.equal(r.z.length,160*90)
    assert.equal(r.mirror.time,t)
    assert.ok(r.mirror.depth.some(v=>v>0))
    assert.equal(r.maps[M.mirror][0].length,128*128)
  }
})
test('Meshes for traffic, animated people, dashboard and car have valid positions, UVs and indices',()=>{
  let total=0
  const types=new Set(Object.values(M))
  const r={
    quality:2,upload(mesh){const result={};this.update(result,mesh);return result},
    update(gpu,mesh){
      const {vertices,indices}=mesh.data()
      const v=new Float32Array(vertices.buffer)
      assert.equal(vertices.byteLength,mesh.n*STRIDE)
      assert.equal(indices.length%3,0)
      for(const i of indices)assert.ok(i<mesh.n)
      for(let i=0;i<mesh.n;i++){
        assert.ok(types.has(vertices[i*STRIDE+15]))
        for(const n of [0,1,2,5,6])assert.ok(Number.isFinite(v[i*7+n]))
      }
      gpu.count=indices.length
      total+=mesh.n
    }
  }
  const people=new People(r)
  const traffic=new TrafficView(r,people)
  const rider={x:0,y:.4,z:0,yaw:1.55,steer:.25,lean:-.22,pitch:.012,style:2,
    spin:-3,frontSpin:-3.2,cycle:{t:.68,impulso:.8,apoyo:0}}
  const before=structuredClone(rider)
  for(const z of [1,54]){
    people.eye=[0,1.7,z]
    const a=[],b=[]
    traffic.cycles.draw(a,rider,3)
    const uploaded=total
    traffic.cycles.draw(b,rider,3)
    assert.ok(a.length>20 && a.every(el=>el.mesh && el.model.every(Number.isFinite)))
    assert.equal(total,uploaded)
    assert.deepEqual(a,b)
    assert.deepEqual(rider,before)
  }
  const car=new PlayerCar(r)
  const items=[]
  for(const inside of [false,true])car.draw(items,driver,inside,false)
  people.draw(items,{...driver,phase:.8,gait:1,jump:0},0,3.8)
  assert.ok(items.some(i=>i.ownCar))
  assert.ok(total>18000)
  r.width=1380;r.height=822
  const scene=new Showroom(r,car)
  r.render=(list,camera)=>{
    assert.ok(camera.eye.concat(camera.target).every(Number.isFinite))
    assert.ok(list.filter(o=>o.ownCar && !o.hidden).length>=5)
    assert.ok(list.every(o=>!o.model || o.model.every(Number.isFinite)))
  }
  for(const entry of catalogue){
    for(const inside of [true,false]){
      scene.render({inside,style:entry.id,color:2,door:inside?0:.612})
    }
  }
})
test('Las matrículas permanecen al girar y varían entre coches del mismo modelo',()=>{
  const moving=Array.from({length:38},(_,id)=>registration({id,style:1}))
  assert.equal(new Set(moving).size,moving.length)
  assert.ok(moving.every(s=>/^\d{4} [BCDFGHJKLMNPRSTVWXYZ]{3}$/.test(s)))
  assert.equal(moving[17],registration({id:17,yaw:1.2,style:1,x:223,z:-78}))
  assert.notEqual(registration({x:4,z:0},true),registration({x:7,z:0},true))
})
test('La protagonista conserva su apariencia y la chaqueta y el retrato originales quedan en el IES',()=>{
  const portraits=[3,6,8]
  for(const [index,portrait] of portraits.entries()){
    const appearance=playerAppearance(undefined,()=>(index+.5)/portraits.length)
    assert.equal(playerAppearance(appearance,()=>assert.fail('Se volvió a elegir al cargar')),index)
    const people=new People({upload:()=>({})},true,appearance)
    const build=people.build()
    build.next()
    const player=people.rigs[0].look
    assert.ok(player.detail && player.slim && !player.rider)
    assert.equal(player.portrait,portrait)
  }
  for(const invalid of [-1,3,1.2,'1',null])assert.equal(playerAppearance(invalid,()=>0),0)
  const author=new People({upload:()=>({})}).rigs[16].look
  assert.ok(author.detail && author.rider && author.jacket)
  assert.equal(author.portrait,0)
})

test('Menu settings and sound keep working when local storage or audio devices are unavailable',()=>{
  const original=globalThis.window
  try{
    globalThis.window={AudioContext:class {constructor(){throw Error('No audio')}}}
    const sound=new Sound()
    sound.unlock()
    sound.effect('horn')
    sound.togglePause(true)
    sound.mute(false)
    assert.equal(sound.ctx,null)
    saveSetting('test',true)
    assert.equal(readSetting('test',false),false)
  }finally{
    if(original===undefined)delete globalThis.window
    else globalThis.window=original
  }
})
async function request(url,method='GET',headers={}){
  const chunks=[]
  const res=new Writable({write(chunk,encoding,next){chunks.push(chunk);next()}})
  res.writeHead=(status,headers)=>Object.assign(res,{status,headers})
  await serve({url,method,headers},res)
  await finished(res)
  return {code:res.status,headers:res.headers,body:Buffer.concat(chunks).toString('utf8')}
}
test('The local server delivers the game, CSS, modules and textures, and limits the served paths',async()=>{
  const page=await request('/?offline')
  assert.equal(page.code,200)
  const deportes=await request('/docs/deporte.md')
  assert.equal(deportes.code,200)
  assert.match(deportes.body,/Climbbox/)
  assert.match(deportes.body,/CrossFit O3/)
  assert.ok(page.body.includes('src/main.js'))
  assert.ok(page.body.includes('Copyright 2026 manusoler'))
  assert.equal((await request('/index.html','HEAD')).headers['Content-Length'],Buffer.byteLength(page.body))
  const partial=await request('/','GET',{range:'bytes=0-9'})
  assert.equal(partial.code,206)
  assert.equal(partial.body,page.body.slice(0,10))
  for(const [url,type] of [['/src/main.js','text/javascript'],['/src/style.css','text/css'],['/assets/asfalto.webp','image/webp'],['/assets/avisos.bin','application/octet-stream']]){
    const response=await request(url,'HEAD')
    assert.equal(response.code,200)
    assert.equal(response.headers['Content-Type'].split(';')[0],type)
    assert.ok(response.headers['Content-Length']>0)
    assert.equal(response.body,'')
  }
  for(const url of ['/src/../package.json','/assets/%2e%2e/tools/mapa.mjs','/tools/build.mjs','/.git/config','/src/falta.js']){
    assert.equal((await request(url)).code,404)
  }
  assert.equal((await request('/','POST')).code,405)
})

test('All destinations generate complete near and distant scenery with valid vertices',async()=>{
  const {City}=await import('../src/city.js')
  const {World}=await import('../src/world.js')
  const {fallbackMap,places}=await import('../src/almeria.js')
  const {Simulation}=await import('../src/simulation.js')
  const {M}=await import('../src/mesh.js')
  const last=Math.max(...Object.values(M))
  const renderer={
    quality:1,width:1280,height:720,profile:{near:105,far:321},
    upload(mesh){
      const {indices,vertices}=mesh.data()
      for(let i=0;i<mesh.n;i++){
        const j=i*7,f=mesh.floats
        if(!Number.isFinite(f[j]+f[j+1]+f[j+2]+f[j+5]+f[j+6]) || vertices[i*28+15]>last)
          assert.fail('Invalid vertex '+i)
      }
      for(let i=0;i<indices.length;i++)if(indices[i]>=mesh.n)assert.fail('Invalid index '+i)
      return {bytes:vertices.byteLength+indices.byteLength,count:indices.length}
    },free(){}
  }
  const city=new City(fallbackMap()),world=new World(city,renderer),sim=new Simulation(city)
  for(const place of places){
    sim.visit(place,false)
    const scene=world.visible(sim.viewpoint(.5),Infinity)
    assert.ok(scene.length>4 && scene.every(o=>o.mesh.count>0),place.name)
    assert.equal(world.pending,0)
  }
  for(const [id,room] of city.rooms){
    const entry=places[id]?{...places[id],indoor:true}:activityEntry(sim,'sala-'+id)?.start
    assert.ok(entry,room.name)
    assert.ok(sim.visit(entry,false))
    // Evitar que un fallo intente volcar las mallas completas de dos salas.
    assert.ok(sim.room===room,'Se esperaba '+room.name+' y se entró en '+sim.room?.name)
    const scene=world.visible(sim.viewpoint(.5),Infinity)
    const moving=scene.filter(piece=>piece.model)
    assert.equal(scene.length-moving.length,room.polished||room.glazed?3:2) // sala, cubierta y posible suelo pulido o cristal
    if(room.railway){
      // Agujas, palanca, cuatro coches, ocho ejes, enganches y bielas.
      assert.equal(moving.length,4+1+4+8+3+2)
      assert.ok(moving.every(piece=>piece.model.every(Number.isFinite)))
      assert.ok(new Set(moving.map(piece=>piece.mesh)).size<moving.length)
    }else if(room.juego){
      const escala=room.juego.modo==='escalada'
      // Tres pesas y tres barras comparten dos mallas. En la pared, el
      // aro aparece al empezar y el arnés y la cuerda solo en la vía alta.
      assert.equal(moving.length,escala?0:6)
      assert.equal(new Set(moving.map(o=>o.mesh)).size,escala?0:2)
      for(const sitio of room.juego.puestos){
        const [u,v]=sitio.acceso
        sim.placeWalker(...room.point(u,v),room.yaw+sitio.yaw)
        assert.ok(sim.interact())
        assert.ok(sim.roomState.practica?.sitio===sitio,sitio.nombre)
        if(escala)room.juego.elegir(sim.roomState.practica,['presaIzq','presaArriba','presaDer'][sitio.apoyos[2].direccion+1],sim)
        else sim.jump()
        for(let i=0;i<24;i++)sim.update(1/120,{})
        const piezas=world.visible(sim.viewpoint(.01),Infinity).filter(o=>o.model)
        assert.equal(piezas.length,escala?(sitio.s?1:3):6)
        assert.ok(piezas.every(o=>o.mesh.count>0 && o.model.every(Number.isFinite)))
        assert.ok(sim.interact())
      }
    }else if(room.playAt==='Piano'){
      // En reposo se envía el teclado en una pieza. Al tocar, todas las
      // blancas comparten una malla y todas las negras, otra.
      assert.equal(moving.length,1)
      assert.ok(moving[0].model.every(Number.isFinite))
      assert.ok(sim.visit({...places[id],indoor:true,insideAt:'Piano'},false))
      assert.ok(sim.roomState.playing)
      const keys=world.visible(sim.viewpoint(.5),Infinity).filter(o=>o.model)
      assert.equal(keys.length,25)
      assert.equal(new Set(keys.map(o=>o.mesh)).size,2)
      assert.ok(keys.every(o=>o.mesh.count>0 && o.model.every(Number.isFinite)))
    }else assert.equal(moving.length,0)
    assert.ok(scene.every(piece=>piece.mesh.count>0))
    assert.ok(scene[0].mesh.count>6000)
    assert.ok(renderer.hall===room,room.name)
    assert.equal(world.pending,0)
    sim.interact()
  }
  world.dispose()
})

test('A courtyard leaves the same open area inside the roof and the collision model',async()=>{
  const {City}=await import('../src/city.js')
  const {emptyMap}=await import('../src/geo.js')
  const map=emptyMap('osm'),m=new Mesh()
  const poly={type:'school',name:'Aula',points:[[10,10],[35,10],[35,40],[10,40]],
    holes:[[[12,14],[18,14],[18,24],[12,24]],[[26,33],[30,25],[34,33]]]}
  map.buildings.push(poly)
  const city=new City(map)
  assert.ok(city.buildingAt(20,18,.3))
  assert.equal(city.buildingAt(15,18,1),null)
  assert.equal(city.buildingAt(30,31,1),null)
  assert.ok(city.buildingAt(17.88,19,.3))
  m.polygon(poly.points,10,0xffffff,M.plaster,5,poly.holes)
  let sum=0
  for(let i=0;i<m.count;i+=3){
    const [a,b,c]=Array.from(m.indices.subarray(i,i+3),j=>[m.floats[j*7],m.floats[j*7+2]])
    const [x,z]=a
    sum+=Math.abs((b[0]-x)*(c[1]-z)-(b[1]-z)*(c[0]-x))*.5
    assert.ok(city.buildingAt((x+b[0]+c[0])/3,(z+b[1]+c[1])/3))
  }
  assert.equal(sum,25*30-60-32)
  const {drawBuilding}=await import('../src/buildings.js')
  drawBuilding(m,city.buildings[0],city,true)
  assert.ok(m.count>300)
})

test('Cube capture culls boxes behind a given face and keeps those that cross a side plane',async()=>{
  const {inReflection}=await import('../src/render.js')
  const eye=[90,7,-24]
  for(let i=0;i<3;i++)for(const s of [-1,1]){
    const dir=[0,0,0];dir[i]=s
    const box=[...eye,1,1,1]
    box[i]+=s*10
    assert.ok(inReflection(box,eye,dir))
    assert.ok(!inReflection(box,eye,dir.map(v=>-v)))
    box[(i+1)%3]+=s*12
    assert.ok(inReflection(box,eye,dir))
    box[(i+1)%3]+=s*.1
    assert.ok(!inReflection(box,eye,dir))
  }
})

import { Occlusion } from '../src/occlusion.js'

test('occlusion keeps sightlines through arcades, narrow gaps, skyline and cast shadows',()=>{
  const oc=new Occlusion({base:()=>0})
  const wall=(z0,z1,x=-10)=>({cx:x,cz:(z0+z1)/2,height:8,points:[[x-1,z0],[x+1,z0],[x+1,z1],[x-1,z1]]})
  const behind=[-120,5,0,3,7,3]
  oc.start([0,2,0])
  oc.blockers([wall(-12,-.01),wall(.01,12),{...wall(-10,10),passages:[{}]}])
  assert.equal(oc.hidden(behind),false)
  oc.blockers([wall(-10,10)])
  assert.equal(oc.hidden(behind),true) // crosses the -π / +π seam
  assert.equal(oc.hidden([-120,100,0,3,7,3]),false)
  assert.equal(oc.hidden([-8,2,0,3,7,3]),false)
  assert.equal(oc.hidden([120,3,0,3,7,3]),false)
  const list=[{box:behind,cast:true},{box:behind},{mesh:{}}]
  oc.filter(list)
  assert.deepEqual(list,[{box:behind,cast:true,hidden:true},{mesh:{}}])
  oc.start([0,10,0])
  oc.blockers([wall(-10,10)])
  assert.equal(oc.hidden(behind),false)
})

import { drawBuilding } from '../src/buildings.js'

test('Las instalaciones de una azotea cóncava se asientan fuera de los patios',()=>{
  const shape=[[0,0],[36,0],[36,16],[22,16],[22,32],[0,32]]
  const patio=[[5,6],[5,18],[17,18],[17,6]]
  const b={cx:18,cz:16,x0:0,z0:0,x1:36,z1:32,points:shape,holes:[patio],height:15,type:'house'}
  const m=new Mesh(220)
  let count=0
  for(let k=0;k<15;k++){
    m.clear()
    drawBuilding(m,{...b,seed:8402+k},{land:{base:()=>0}},true)
    for(let i=0;i<m.n;i++){
      const index=i*7
      const x=m.floats[index],y=m.floats[index+1],z=m.floats[index+2]
      assert.ok(Number.isFinite(x+y+z))
      if(y<=16)continue
      assert.ok(x>=0 && x<=36 && z>=0 && z<=32 && (x<=22 || z<=16))
      assert.ok(x<=5 || x>=17 || z<=6 || z>=18)
      count++
    }
  }
  assert.ok(count>250)
})

test('pitched roofs finish at the mapped ridge with finite geometry at both levels of detail',()=>{
  for(const detail of [true,false])for(const roof of ['gabled','hipped','pyramidal']){
    const b={cx:2,cz:3,x0:-1,z0:-8,x1:5,z1:14,
      points:[[-1,-8],[5,-8],[5,14],[-1,14]],height:14,rise:3,roof,type:'house',seed:424}
    const m=new Mesh(34)
    drawBuilding(m,b,{land:{base:()=>6}},detail)
    let top=-Infinity
    for(let i=0;i<m.n;i++){
      const y=m.floats[i*7+1]
      assert.ok(Number.isFinite(y))
      top=Math.max(y,top)
    }
    assert.equal(top,20)
  }
})

test('La galería local sirve sus fotos y el navegador puede solicitar rangos de bytes',async()=>{
  const text=await request('/docs/galeria.html')
  assert.equal(text.code,200)
  assert.match(text.body,/Jugar desde Carrefour/)
  const size=Buffer.byteLength(text.body)
  const part=await request('/docs/galeria.html','GET',{range:'bytes=0-8'})
  assert.equal(part.code,206)
  assert.equal(part.body,text.body.slice(0,9))
  assert.equal(part.headers['Content-Range'],'bytes 0-8/'+size)
  const suffix=await request('/docs/galeria.html','GET',{range:'bytes=-5'})
  assert.equal(suffix.body,text.body.slice(-5))
  assert.equal((await request('/docs/galeria.html','HEAD',{range:'bytes='+size+'-'})).code,416)
  assert.equal((await request('/docs/capturas/gal54.jpg','HEAD')).headers['Content-Type'],'image/jpeg')
  assert.equal((await request('/docs/../src/main.js')).code,404)
})

test('The three rear mirrors face distinct lanes and the blind spot clears after a car passes',async()=>{
  const { mirrorViews, blindSpots }=await import('../src/mirrors.js')
  const car=newDriver()
  const views=mirrorViews(car,{eye:[-.366,1.175,.236],target:[-.366,1,-1],fov:1.09},2.63)
  const [rear,left,right]=views
  assert.ok(rear.dir[2]>.9 && !rear.side)
  assert.ok(left.dir[0]<-.28 && left.eye[0]<-1 && left.side===-1)
  assert.ok(right.dir[0]>.28 && right.eye[0]>1 && right.side===1)
  const near={...newDriver(),x:-3.67,z:2,speed:5,style:2}
  const traffic={enabled:true,cars:[near]}
  blindSpots(car,traffic)
  assert.ok(car.blindLeft && !car.blindRight)
  near.z=-6
  blindSpots(car,traffic)
  assert.ok(!car.blindLeft)
  near.x=3.55;near.z=4
  blindSpots(car,traffic)
  assert.ok(car.blindRight)
  near.yaw=Math.PI
  blindSpots(car,traffic)
  assert.ok(!car.blindRight)
})
