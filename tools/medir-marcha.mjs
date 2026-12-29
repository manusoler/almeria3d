// Ejecutar con node tools/medir-marcha.mjs. Sólo simula al jugador.
// Un paso de física dura 1/120 s con independencia del dibujo.
import assert from 'node:assert/strict'
import { accelerate,finishStep,posture,stride } from '../src/marcha.js'
import { TAU } from '../src/math.js'

const dt=1/120,fases=64
const sinSonido=()=>{}
const relieves=[
  ['Rampa',z=>.16*Math.max(0,Math.min(1.7,z))],
  [['Valle','Cresta'],z=>.18*Math.abs(z)],
  ['Bordillo',z=>z>0?.16:0],
  ['Peldaños',z=>.158*Math.min(4,Math.max(0,Math.ceil(z/.34)))],
  ['Resalte',z=>z>0 && z<.25?.075:0]
]

function llano(speed){
  const n=384,tiempo=2*stride(speed)/speed/n
  const p={style:0,speed,gait:1}
  let min=Infinity,max=-Infinity,pico=0,anterior
  for(let i=0;i<=n;i++){
    p.phase=TAU*i/n
    const {height}=posture(p,i*tiempo)
    min=Math.min(min,height)
    max=Math.max(max,height)
    if(i)pico=Math.max(pico,Math.abs(height-anterior)/tiempo)
    anterior=height
  }
  return {recorrido_mm:Math.round(1000*(max-min)),pico_m_s:+pico.toFixed(2)}
}

function medir(forma,run,signo){
  const suelo=(x,z)=>signo*forma(-z)
  const input={forward:1,right:0,run}
  let max=0,bruscos=0,pasos=0,lecturas=0
  // Sólo cuentan las consultas de la postura, aparte de la cota ya
  // conocida por el movimiento. La zancada se estabiliza antes del tramo.
  const muestra=(x,z)=>{lecturas++;return suelo(x,z)}
  for(let i=0;i<fases;i++){
    const z=run?8.387:3.825
    const p={x:0,y:suelo(0,z),z,yaw:0,speed:0,phase:TAU*i/fases,gait:0,vx:0,vy:0,vz:0,jump:0}
    let altura
    for(let j=0;j<600;j++){
      const rumbo=accelerate(p,input,0,dt)
      const dx=p.vx*dt,dz=p.vz*dt
      p.x+=dx
      p.z+=dz
      finishStep(p,dt,dx,dz,suelo(p.x,p.z),rumbo,0,false,false,false,false,sinSonido)
      if(p.z>1.3)continue
      if(p.z< -3)break
      const y=p.y+posture(p,j*dt,muestra).height
      if(altura!=null){
        const cambio=Math.abs(y-altura)
        max=Math.max(max,cambio)
        if(cambio>.045)bruscos++
        pasos++
      }
      altura=y
    }
    assert.ok(p.z< -3 && Number.isFinite(altura),'El jugador debe completar el tramo')
  }
  assert.ok(Number.isFinite(max))
  return {max_mm:Math.round(max*1000),bruscos,pasos,lecturas}
}

console.log('Movimiento vertical de la cadera en un ciclo completo')
console.table({Andar:llano(2.08),Correr:llano(5.89)})
const filas={}
for(const [nombre,forma] of relieves)for(const correr of [false,true])for(const signo of [1,-1]){
  // El signo invierte el perfil. Un valle invertido ya es una cresta.
  const relieve=Array.isArray(nombre)?nombre[signo>0?0:1]:nombre+(signo>0?' +':' −')
  const caso=relieve+(correr?' · correr':' · andar')
  filas[caso]=medir(forma,correr,signo)
}
console.log('Perfil original (+) o invertido (−) · Consultas al suelo desde la postura')
console.log(fases*Object.keys(filas).length,'pasadas · Máximo en mm por paso de física · Bruscos si superan 45 mm')
console.table(filas)
for(const clave of ['bruscos','pasos','lecturas']){
  console.log(clave,Object.values(filas).reduce((n,f)=>n+f[clave],0))
}
