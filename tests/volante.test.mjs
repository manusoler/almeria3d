import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue } from '../src/body-spec.js'
import { PlayerCar } from '../src/car.js'
import { offset, point } from '../src/math.js'
import { newDriver } from '../src/simulation.js'
import { advanceTransfer, beginTransfer, drawTransfer } from '../src/transfer.js'

// Identificar cada mano y el extremo de la manga sin volver a crear los personajes.
const rig={chest:'torso',head:{cap:'gorra',animated:()=> 'cabeza'},shoulder:.172,
  upper:'muslo',shin:'pierna',foot:'pie',arm:'brazo',gripArm:'manga',
  grips:['izquierda','derecha'],hands:{loose:['libreI','libreD']}}
const distancia=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const centro=m=>point(m,[0,0,0])
function modelos(sim,transfer){
  const items=[]
  drawTransfer(items,{...sim,transfer},rig,'sombra')
  return items
}

test('El conductor agarra el aro con las dos manos al girar en cada coche y en el taxi',()=>{
  const vista=new PlayerCar({upload:()=>({}),free(){}})
  for(const id of [...catalogue.map(c=>c.id),9])for(const steer of [-.57,-.2,0,.2,.57]){
    const car={...newDriver(),garage:id,steer,pitch:.115,roll:-.08,yaw:.61}
    if(id===9)car.work={kind:'taxi',modelId:9,trip:0}
    const items=[],sim={car,walker:{x:1.6,y:0,z:1,yaw:0},time:0}
    vista.draw(items,car)
    const aro=items.find(o=>o.mesh===vista.outline).model
    const cuerpo=modelos(sim,null),mangas=cuerpo.filter(o=>o.mesh==='manga')
    for(const [j,g] of rig.grips.entries()){
      const mano=cuerpo.find(o=>o.mesh===g).model
      const radio=centro(mano).map((v,i)=>v-aro[12+i])
      assert.ok(Math.abs(Math.hypot(...radio)-.173)<.00001)
      assert.ok(Math.abs(radio[0]*aro[8]+radio[1]*aro[9]+radio[2]*aro[10])<.00001)
      assert.ok(Math.abs(radio[0]*mano[0]+radio[1]*mano[1]+radio[2]*mano[2])<.00001)
      assert.ok(distancia(point(mano,[0,.019,.047]),point(mangas[j].model,[0,-.261,0]))<.00001)
    }
  }
})

test('Ambas salidas parten del asiento del conductor y se pueden invertir sin saltos',()=>{
  const city={collision:()=>false}
  const muñecas=lista=>lista.filter(o=>o.mesh==='manga').map(o=>point(o.model,[0,-.261,0]))
  for(const [garage,steer] of [[-1,0],[7,-.57],[10,.57]])for(const lado of [-1,1]){
    const car={...newDriver(),garage,steer,yaw:.51}
    const [x,z]=offset([0,0],1.62*lado,1.086,car.yaw)
    const sim={car,city,walker:{x,y:0,z,yaw:car.yaw},time:0}
    let estado=beginTransfer(sim,{},false)
    assert.equal(estado.side,lado)
    const inicio=modelos(sim,null),primero=modelos(sim,estado)
    for(const [i,p] of primero.entries())
      assert.ok(distancia(centro(p.model),centro(inicio[i].model))<.0001)
    let anterior=primero
    for(let i=1;i<=90;i++){
      estado=advanceTransfer(estado,1/90,false)
      const actual=modelos(sim,estado)
      assert.ok(distancia(centro(anterior[0].model),centro(actual[0].model))<.06)
      const previas=muñecas(anterior)
      for(const [j,p] of muñecas(actual).entries())assert.ok(distancia(previas[j],p)<.09)
      if([6,19,37,90].includes(i)){
        const vuelta=beginTransfer({...sim,transfer:estado},{},true)
        assert.deepEqual(modelos(sim,vuelta),actual)
        const atras=modelos(sim,advanceTransfer(vuelta,1/90,false))
        for(const [j,p] of atras.entries())
          assert.ok(distancia(centro(p.model),centro(anterior[j].model))<.0001)
      }
      anterior=actual
    }
  }
})
