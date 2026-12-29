import assert from 'node:assert/strict'
import { along, angle, distance, heading, offset } from '../src/math.js'
import { Simulation } from '../src/simulation.js'
import { entorno, mando } from './entrada-simulada.mjs'

// El mismo conductor decide 15 veces por segundo. Mantener el mando
// entre decisiones deja variar los fps sin adelantar un giro o el freno.
function conductor(tipo,ui){
  const {doc,gas,marcha,freno,palanca,mandos}=ui
  const pad=mando()
  if(tipo==='mando')mandos.push(pad)
  let avance=0,giro=0,parar=false
  return (v,x,f)=>{
    if(tipo==='teclado'){
      const tecla=(code,on,antes)=>{
        if(on!==antes)doc.emitir(on?'keydown':'keyup',null,{code})
      }
      tecla('KeyW',v>0,avance>0);tecla('KeyS',v<0,avance<0)
      tecla('KeyD',x>0,giro>0);tecla('KeyA',x<0,giro<0)
      tecla('Space',f,parar)
    }else if(tipo==='mando'){
      pad.axes[0]=x
      pad.buttons[7]={pressed:v>0,value:Math.max(v,0)}
      pad.buttons[6]={pressed:v<0,value:Math.max(-v,0)}
      pad.buttons[1].pressed=f
    }else{
      if(x!==giro)palanca.emitir(x?(giro?'pointermove':'pointerdown'):'pointerup',1,{clientX:50+x*43})
      if((v>0)!==(avance>0))gas.emitir(v>0?'pointerdown':'pointerup',2)
      if((v<0)!==(avance<0))marcha.emitir(v<0?'pointerdown':'pointerup',3)
      if(f!==parar)freno.emitir(f?'pointerdown':'pointerup',4)
    }
    avance=v;giro=x;parar=f
  }
}

function girar(cx,cz,radio,arco){
  return (c,paso)=>{
    if(!paso)Object.assign(c,{x:cx+radio,z:cz,yaw:0,speed:8})
    const rumbo=Math.atan2(c.x-cx,cz-c.z)-Math.PI/2
    const desvio=Math.hypot(c.x-cx,c.z-cz)-radio
    const error=angle(rumbo-Math.atan2(desvio,5.5)-c.yaw-.135*(c.chassis?.yawRate??0))
    const parar=Math.abs(c.yaw)>arco-.17
    if(parar && Math.abs(c.speed)<.01)return
    assert.ok(Math.abs(desvio)<1,'Se sale del carril de la glorieta')
    return [!parar && c.speed<9.3?1:0,error<-.01?-1:error>.075?1:0,parar]
  }
}

function aparcar(c,paso){
  const a=[512,923],b=[685,1034],yaw=heading(a,b)
  const [x,z]=offset(along(a,b,.45),2.1,0,yaw)
  if(!paso)Object.assign(c,{x,z,yaw})
  if(paso<20)return [paso<14?-1:0,1,false]
  if(paso<44)return [0,-1,false]
  if(paso<54)return [0,0,true]
  assert.ok(distance([c.x,c.z],offset([x,z],2.55,6.6,yaw))<.25)
  assert.ok(Math.abs(angle(c.yaw-yaw))<.04)
}

// Estas calles y radios corresponden al plano aproximado.
export function comprobarManiobras(test,city){
  for(const [nombre,maniobra] of [
    ['Curva de la plaza de Barcelona',girar(693,373,17.2,Math.PI/2)],
    ['Glorieta de Cabo de Gata',girar(1699,1853,24,Math.PI*1.5)],
    ['Aparcamiento en línea',aparcar]
  ])test(nombre+' · teclado, tacto y mando a 15, 30 y 60 fps',t=>{
    const ui=entorno(t),referencia=[]
    for(const tipo of ['teclado','tacto','mando'])for(const fps of [15,30,60]){
      ui.mandos.length=0
      ui.input.clear()
      const enviar=conductor(tipo,ui)
      const s=new Simulation(city,{event:ev=>assert.notEqual(ev,'bump')})
      s.drive=s.calm=true
      const c=s.car
      let i=0
      for(;;i++){
        const orden=maniobra(c,i)
        if(!orden)break
        assert.ok(i<300,'La maniobra no ha terminado')
        if(!i){c.travel=c.yaw;s.fitCar();s.resetCamera()}
        enviar(...orden)
        for(let j=0;j<fps/15;j++)s.update(1/fps,ui.input.sample())
        assert.ok(city.net.surface(c.x,c.z,.1,true))
        const p=[c.x,c.z]
        if(tipo==='teclado' && fps===15)referencia.push({p,yaw:c.yaw,v:c.speed,cam:s.camera.yaw})
        else{
          const r=referencia[i]
          assert.ok(r && distance(p,r.p)<.01 && Math.abs(c.speed-r.v)<.01)
          assert.ok(Math.abs(angle(c.yaw-r.yaw))<.001)
          assert.ok(Math.abs(angle(s.camera.yaw-r.cam))<.03)
        }
      }
      assert.equal(i,referencia.length)
      assert.ok(Math.abs(c.speed)<.01)
    }
  })
}
