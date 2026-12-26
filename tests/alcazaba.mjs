import assert from 'node:assert/strict'
import { along, distance, heading, offset } from '../src/math.js'
import { accesoLocal, climb, juntoVela, pasoVela, planoJardin, planoLevante, planoVela } from '../src/fortress-plan.js'
import { sendaHuerta } from '../src/huerta-alcazaba.js'
import { at, Simulation } from '../src/simulation.js'
import { districtEntry } from '../src/rincones.js'
import { walkLevel } from '../src/suelo.js'

export function checkAlcazaba(check,city,plan,paseo){
  const real=!!city.land.ascent,zona=plan+' · Alcazaba · '
  const {p,h,inicio,fin,culebra,estrella}=planoJardin(real)
  check(zona+'las visitas del primer recinto se alcanzan a pie desde la red del GPS',()=>{
    const keys=['Justicia','Culebra','Estrella','Aljibe']
    if(real)keys.push('Espejos','Saliente','Vela')
    const sim=new Simulation(city)
    for(const key of keys){
      const vista=city.vistasBarrio.get('Casco histórico')?.get(key)
      assert.ok(vista?.streetWalk,key)
      const {points}=vista.streetWalk
      const calle=city.net.nearest(...points[0],{walk:true,radius:.1})
      assert.ok(calle && (!real || city.net.mainComponent(false)[calle.e.id]),key)
      assert.deepEqual(points.at(-1),vista.access)
      for(let i=1;i<points.length;i++)paseo(city,points[i-1],points[i])
      assert.ok(sim.visit(districtEntry('Casco histórico',key),false))
      assert.ok(distance(at(sim.player),vista.access)<.03,key)
      assert.ok(Math.abs(sim.walker.y-walkLevel(city,...vista.access))<.1,key)
    }
  })
  check(zona+'los dos lados de la acequia suben desde la Culebra hasta la Estrella',()=>{
    for(const [t,i] of [[culebra,501],[estrella,502]]){
      const q=p(0,t)
      assert.equal(city.objectAt(...q,.31)?.type,'wall')
      assert.ok(city.fountains.some(f=>f.index===i && distance(q,[f.x,f.z])<.01))
      assert.ok(Math.abs(walkLevel(city,...p(2.19,t))-h(t)-.05)<.001)
    }
    for(const u of [-2.08,2.08]){
      paseo(city,p(u,real?1:9.1),p(u,real?84.9:64.9),.17)
      let n=0,y=walkLevel(city,...p(u,inicio))
      for(let t=inicio;t<=fin;t+=.09){
        const altura=walkLevel(city,...p(u,t))
        if(altura>y+.12)n++
        y=altura
      }
      assert.equal(n,real?96:40)
    }
  })
  if(!real){
    check(zona+'la subida desde Almanzor apoya en peldaños también bajo la Guardia',()=>{
      const [a,b]=accesoLocal
      const via=city.map.roads.find(v=>v.name==='Acceso a la Alcazaba')
      assert.deepEqual(via.points.slice(0,3),accesoLocal)
      paseo(city,a,b)
      for(const t of [.22,.42,.733,.899])assert.ok(city.stepAt(...along(a,b,t))>19)
    })
    return
  }
  check(zona+'los caminos del Saliente y la huerta se comunican con la escalera y la Vela',()=>{
    const ruta=puntos=>{
      for(let i=1;i<puntos.length;i++)paseo(city,puntos[i-1],puntos[i])
    }
    const v=planoVela(),l=planoLevante()
    ruta([climb.at(-1),[-582.49,-52.26],[-587.32,-62.02],p(-1.85,-.37),p(-1.85,4.2)])
    ruta([l.p(24,-44),l.p(24,32.14),p(12.33,30.97),p(12.33,74.62),p(12.55,77.43)])
    ruta([p(-12.2,24.5),p(-12.2,77.24),v.p(0,7.3)])
    ruta(sendaHuerta())
    ruta([p(2.42,83.23),p(-1.82,84.519),v.p(0,0),v.p(0,41),juntoVela(-6.3,6.1),...pasoVela])
    for(const u of [-1.4,1.4])paseo(city,v.p(u,.1),v.p(u,40.93))
  })
  check(zona+'el muro se cruza por las dos torres y cierra bajo la espadaña',()=>{
    const w=juntoVela
    for(const u of [-27.37,43.957]){
      paseo(city,w(u,6.35),w(u,-3.65))
      const q=w(u,2.4),y=walkLevel(city,...q)
      assert.ok(city.belowCeiling(...q,y+7,y)<y+4.5)
    }
    assert.equal(city.collision(...w(0,2.36),.323),'wall')
    assert.equal(city.collision(...w(24.948,4.852),.323),'wall')
    for(const k of ['Alberca','CasasArabes','Homenaje']){
      const v=city.vistasBarrio.get('Casco histórico').get(k)
      assert.deepEqual(v.streetWalk.points.slice(1,4),pasoVela.slice(1))
    }
  })
  check(zona+'la escalinata arranca a nivel de la acera y gira sin atravesar los pretiles',()=>{
    const puntos=climb.map(([x,z])=>[x,z])
    paseo(city,[-554.25,2.09],puntos[0])
    for(let i=1;i<puntos.length;i++){
      const a=puntos[i-1],b=puntos[i],giro=heading(a,b)
      assert.ok(Math.abs(walkLevel(city,...a)-climb[i-1][2])<.011)
      for(const u of [-.78,0,.78])paseo(city,offset(a,u,0,giro),offset(b,u,0,giro),.171)
    }
    for(const [i,t] of [[4,.06],[14,.51]]){
      const q=along(puntos[i],puntos[i+1],t),y=walkLevel(city,...q)
      const alto=city.belowCeiling(...q,y+9,y)-y
      assert.ok(alto>2.24 && alto<5.4)
      assert.equal(city.collision(...offset(q,2.648,0,heading(puntos[i],puntos[i+1])),.318),'wall')
    }
  })
  check(zona+'se puede correr desde la parada 409 por las dos puertas y regresar a la calle',()=>{
    const sim=new Simulation(city)
    sim.visit(districtEntry('Casco histórico','Justicia'),false)
    const [x,z,y]=climb[0]
    Object.assign(sim.walker,{x,y,z})
    for(const fps of [30,60]){
      const puntos=fps===30?climb:[...climb].reverse()
      for(const destino of puntos.slice(1)){
        for(let i=0;i<fps*5 && distance(at(sim.player),destino)>.24;i++){
          sim.camera.yaw=heading(at(sim.player),destino)
          sim.update(1/fps,{run:true,forward:1})
        }
        assert.ok(distance(at(sim.player),destino)<.25,destino.join())
      }
      assert.ok(Math.abs(sim.walker.y-puntos.at(-1)[2])<.24)
    }
  })
  check(zona+'la oficina del Saliente conserva su huella y se bordea por el adarve',()=>{
    const oficina=city.buildings.find(o=>o.name==='Baluarte del Saliente')
    assert.ok(oficina?.modelo && oficina.points.length>=4)
    const centro=city.buildingAt(-481.97,-49.44,.21)
    assert.equal(centro,oficina)
    for(const e of city.net.edges){
      if(e.a[0]<-510 || e.a[0]>-465 || e.a[1]<-60 || e.a[1]>-38 || !e.road.foot)continue
      paseo(city,e.a,e.b)
    }
  })
}
