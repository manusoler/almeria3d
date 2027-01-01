import test from 'node:test'
import assert from 'node:assert/strict'
import { Atlas } from '../src/map.js'
import { Grid } from '../src/math.js'

function barrio(t){
  const before=Object.getOwnPropertyDescriptor(globalThis,'Path2D')
  t.after(()=>{
    if(before)Object.defineProperty(globalThis,'Path2D',before)
    else delete globalThis.Path2D
  })
  globalThis.Path2D=class {
    parts=[]
    moveTo(x,z){this.parts.push([[x,z]])}
    lineTo(x,z){this.parts.at(-1).push([x,z])}
  }
  const blocks=new Grid(16),grid=new Grid(10)
  const atlas=Object.create(Atlas.prototype)
  atlas.city={blocks,net:{grid}}
  atlas.display={}
  const hud={canvas:{}},dash={canvas:atlas.display}
  return {atlas,blocks,grid,hud,dash}
}

test('Cada minimapa mantiene una consulta y revisa las dos cuadrículas al cruzar el borde',t=>{
  const {atlas,blocks,grid,hud,dash}=barrio(t)
  const points=[[16,4],[17,5],[16,5]]
  blocks.insert({points},{x0:16,z0:4,x1:17,z1:5})
  const e={road:{major:true},a:[10,4],b:[13,4]}
  grid.insert(e,{x0:10,z0:4,x1:13,z1:4})
  const small=atlas.miniLayout(hud,4,4,2)
  assert.equal(small.lots.length,0)
  assert.equal(small.roads[2].parts.length,0)
  const car=atlas.miniLayout(dash,10,4,9)
  assert.equal(car.lots.length,1)
  assert.equal(atlas.miniLayout(hud,5,4,2),small)
  const road=atlas.miniLayout(hud,8,4,2)
  assert.deepEqual(road.roads[2].parts,[[e.a,e.b]])
  assert.equal(road.lots.length,0)
  const street=atlas.miniLayout(hud,12,4,2)
  assert.equal(street.lots.length,0)
  const next=atlas.miniLayout(hud,14,4,2)
  assert.deepEqual(next.lots[0].parts,[points])
  assert.equal(atlas.miniLayout(dash,10,4,9),car)
  assert.notEqual(atlas.miniLayout(hud,4,4,2),small)
})

test('El minimapa conserva patios, tipos de vía y lotes sin repetir las calles largas',t=>{
  const {atlas,blocks,grid,hud}=barrio(t)
  const points=[[0,0],[6,0],[6,6],[0,6]],hole=[[1,1],[1,2],[2,2],[2,1]]
  const box={x0:-11,z0:-11,x1:12,z1:12}
  for(let i=0;i<25;i++)blocks.insert({points,holes:[hole]},box)
  for(const [i,road] of [{foot:true,major:true},{},{major:true}].entries()){
    grid.insert({road,a:[-11,i],b:[12,i]},box)
  }
  const layout=atlas.miniLayout(hud,0,0,13)
  assert.deepEqual(layout.lots.map(p=>p.parts.length),[48,2])
  assert.deepEqual(layout.lots[1].parts,[points,hole])
  for(const [i,road] of layout.roads.entries())assert.deepEqual(road.parts,[[[-11,i],[12,i]]])
  assert.equal(atlas.miniLayout(hud,0,0,14),layout)
  assert.notEqual(atlas.miniLayout(hud,0,0,17),layout)
  assert.notEqual(atlas.miniLayout(hud,0,-12,17),layout)
})

function lienzos(t){
  const before=Object.getOwnPropertyDescriptor(globalThis,'document')
  t.after(()=>{
    if(before)Object.defineProperty(globalThis,'document',before)
    else delete globalThis.document
  })
  const made=[]
  const lienzo=(width=0,height=0)=>{
    const canvas={width,height,calls:[]}
    const g=new Proxy({canvas},{get:(o,k)=>k in o?o[k]:(...a)=>{canvas.calls.push([k,...a])}})
    canvas.getContext=()=>g
    return canvas
  }
  globalThis.document={createElement(){made.push(lienzo());return made.at(-1)}}
  const atlas=Object.create(Atlas.prototype)
  const fondos=[]
  atlas.ground=(...a)=>{fondos.push(a.slice(1))}
  return {atlas,fondos,made,lienzo}
}

test('El fondo del minimapa se copia girado y solo se rehace al agotar el margen o cambiar el zoom',t=>{
  const {atlas,fondos,made,lienzo}=lienzos(t)
  // Radar de 92 px con densidad 2, como en un móvil de 844 × 390.
  const size=92,scale=size/171,mini=lienzo(184,184),g=mini.getContext()
  assert.equal(atlas.backdrop(g,size,1000,2000,scale,.4),true)
  assert.equal(made.length,1)
  assert.deepEqual([made[0].width,made[0].height],[276,276])
  const half=276/2/(scale*2)
  assert.deepEqual(fondos,[[1000,2000,half,half,scale,true,false,true]])
  assert.deepEqual(made[0].calls.find(c=>c[0]==='fillRect'),['fillRect',0,0,276,276])
  assert.deepEqual(made[0].calls.filter(c=>c[0]==='setTransform').at(-1),
    ['setTransform',scale*2,0,0,scale*2,138-1000*scale*2,138-2000*scale*2])
  const copia=()=>mini.calls.splice(0).filter(c=>['rotate','scale','drawImage'].includes(c[0]))
  assert.deepEqual(copia(),[['rotate',-.4],['scale',.5,.5],['drawImage',made[0],-138,-138]])
  // Dentro del margen de medio radio (42,75 m) solo cambia la copia.
  atlas.backdrop(g,size,1030,1960,scale,1.2)
  assert.equal(fondos.length,1)
  const [,,[,,u,v]]=copia()
  assert.ok(Math.abs(u+138+30*scale*2)<1e-9 && Math.abs(v+138-40*scale*2)<1e-9)
  atlas.backdrop(g,size,1044,1960,scale,1.2)
  assert.deepEqual(fondos.at(-1).slice(0,2),[1044,1960])
  // Al acelerar, el zoom se aleja poco a poco: hasta un 8 % vale la copia.
  atlas.backdrop(g,size,1044,1960,scale/1.07,0)
  assert.equal(fondos.length,2)
  assert.deepEqual(copia().at(-2),['scale',.5/1.07,.5/1.07])
  atlas.backdrop(g,size,1044,1960,scale/1.09,0)
  assert.equal(fondos.length,3)
  assert.equal(fondos[2][4],scale/1.09)
  assert.equal(made.length,1)
})

test('El fondo del minimapa se adapta a la densidad, queda acotado y se devuelve',t=>{
  const {atlas,fondos,made,lienzo}=lienzos(t)
  // Escritorio: 220 px con densidad 1 se guardan a 1,5× para el giro.
  const uno=lienzo(220,220)
  atlas.backdrop(uno.getContext(),220,0,0,220/171,0)
  assert.equal(made[0].width,495)
  assert.ok(Math.abs(uno.calls.find(c=>c[0]==='scale')[1]-1/1.5)<1e-12)
  const dos=lienzo(440,440)
  atlas.backdrop(dos.getContext(),220,0,0,220/171,0)
  assert.equal(fondos.length,2)
  assert.equal(made.length,1)
  assert.equal(made[0].width*made[0].height,435600)
  atlas.releaseMini()
  assert.deepEqual([made[0].width,made[0].height,atlas.base],[1,1,null])
  atlas.releaseMini()
  atlas.backdrop(dos.getContext(),220,0,0,220/171,0)
  assert.equal(made.length,2)
  assert.equal(fondos.length,3)
  // Sin contexto para la copia se vuelve al dibujo vectorial.
  atlas.releaseMini()
  globalThis.document.createElement=()=>({width:0,height:0,getContext:()=>null})
  assert.equal(atlas.backdrop(dos.getContext(),220,0,0,220/171,0),false)
  assert.equal(atlas.base,null)
})
