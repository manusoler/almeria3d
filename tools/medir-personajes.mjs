// node tools/medir-personajes.mjs
// Mide la preparación de una imagen por el hilo de JavaScript. No pinta
// la calle ni el personaje. La física avanza a 120 Hz y el dibujo a 30 Hz.
import assert from 'node:assert/strict'
import { accelerate, cadence, finishStep, takeOff } from '../src/marcha.js'
import { People } from '../src/people.js'
import { SoftwareRenderer } from '../src/software.js'

const dt=1/120
const suelo=(x,z)=>.105*Math.sin(.63*x-.541*z)
const sinSonido=()=>{}

class Medidor extends SoftwareRenderer {
  constructor(){
    super()
    // Sin lienzo ni texturas. update amplía las tablas al recibir la primera malla.
    this.flags=new Uint8Array(0)
    this.cambios=0
    this.bytes=0
    this.indices=0
  }
  vertexGroups(m,movil){
    const grupos=super.vertexGroups(m,movil)
    this.indices+=grupos.byteLength
    return grupos
  }
  updateVertices(g,m,grupos){
    this.cambios++
    this.bytes+=g.c.byteLength
    super.updateVertices(g,m,grupos)
  }
}

function escena({grupo=0,saltos=false,terraza=false}){
  const motor=new Medidor(),gente=new People(motor)
  const vecinos=Array.from({length:grupo},(_,i)=>({
    x:.67*i,y:0,z:1.75*(i-6),yaw:i%2?0:Math.PI,
    style:terraza?[1,11,12,16][i]:1+i%7,
    speed:1.165+.073*i,phase:0,gait:terraza?0:1
  }))
  const entrada={forward:1,right:0,run:false}
  const items=[]
  return n=>{
    const actor={x:0,y:0,z:0,yaw:0,vx:0,vz:0,vy:0,phase:0,gait:0,jump:0,speed:0}
    let suma=0,piezas=0
    motor.cambios=motor.bytes=0
    const inicio=process.threadCpuUsage()
    for(let i=0;i<n;i++){
      const t=i/30
      items.length=0
      if(!terraza){
        entrada.run=i%87<43
        if(saltos && i%33===0)takeOff(actor,suelo)
        const rumbo=1.756*Math.sin(t*.345)
        for(let j=0;j<4;j++){
          const deseo=accelerate(actor,entrada,rumbo,dt)
          const dx=actor.vx*dt,dz=actor.vz*dt
          actor.x+=dx
          actor.z+=dz
          finishStep(actor,dt,dx,dz,suelo(actor.x,actor.z),deseo,rumbo,false,false,false,false,sinSonido,suelo)
        }
        gente.draw(items,actor,0,t,false,false,suelo)
      }
      for(const p of vecinos){
        p.phase=t*p.speed*cadence(p.speed)
        if(terraza){
          p.elapsed=t%1.76
          p.gesture=.495+.493*Math.sin(2*t)
          p.speech=.84+.15*Math.sin(9*t)
        }
        gente.draw(items,p,p.style,t)
      }
      piezas+=items.length
      for(const item of items)suma+=item.model[13]+item.model[2]
    }
    const tiempo=process.threadCpuUsage(inicio)
    assert.ok(piezas>0 && Number.isFinite(suma) && motor.cambios>0)
    return {us:(tiempo.user+tiempo.system)/n,piezas,cambios:motor.cambios,bytes:motor.bytes,indices:motor.indices}
  }
}

const casos=[
  ['Paseo y carrera',468,{}],
  ['Saltos',462,{saltos:true}],
  ['Con diez peatones',315,{grupo:10}],
  ['Cuatro en la terraza',138,{grupo:4,terraza:true}]
]
const resultados=[]
for(const [nombre,n,opciones] of casos){
  const medir=escena(opciones),tiempos=[]
  let datos
  for(let i=-5;i<9;i++){
    const {us,...fila}=medir(n)
    if(i<0)continue
    if(datos)assert.deepEqual(fila,datos)
    datos=fila
    tiempos.push(us)
  }
  tiempos.sort((a,b)=>a-b)
  resultados.push({escena:nombre,imágenes:n,'µs/imagen':+tiempos[4].toFixed(2),
    'cambios/imagen':+(datos.cambios/n).toFixed(2),'bytes/imagen':Math.round(datos.bytes/n),
    'índices (bytes)':datos.indices})
}
console.log('Preparación por software. Mediana del tiempo de CPU en nueve pasadas tras cinco de calentamiento.')
console.table(resultados)
