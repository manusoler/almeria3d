import { bounds, len2, offset } from './math.js'

export const awnings=[
  [[-31.81,-6.06],[-18.21,-5.9],[-6.23,-6.28],[11.87,-7.69],[18.9,-7.5]],
  [[-32.56,8.55],[-19.66,8.71],[-6.7,8.51],[9.86,9.66]]
]

// Los pasos del Mediterráneo del plano local los pinta la propia vía.
// En la rotonda del plano incluido ya está marcada la calzada este.
function markCrossings(plan,net,local){
  const crossings=plan.crossings=local?[
    [1581.2,-953.59],[1614.39,-950.65],[1622.75,-945.95],[1692.36,-941.45]
  ]:[
    [1438.6,-983.04],[1448.19,-988.75],[1535.84,-995.32],[1547.02,-994.23],
    [1629.65,-984.05],[1639.11,-984.79],[1704.39,-977.06],[1767.33,-987.51]
  ]
  net.assignCrossings(crossings)
  // Reservar también las dos entradas de cada paso. En una esquina la
  // señal puede venir de la calle perpendicular, incluso de otro tramo.
  const {x0,z0,x1,z1}=bounds(crossings)
  const pads=crossings.map(([x,z])=>net.nearest(x,z,{drive:true,radius:5})).filter(Boolean)
  plan.onCrossing=(x,z)=>x>x0-10 && x<x1+10 && z>z0-10 && z<z1+10 && pads.some(p=>{
    const {dx,dz,road}=p.e,u=x-p.x,v=z-p.z
    return Math.abs(dx*u+dz*v)<2.06 && Math.abs(dz*u-dx*v)<road.width/2+2.42
  })
}

// El centro del quiosco y el del recinto infantil definen los dos marcos.
// En el plano sencillo la calle Grecia está más al oeste y el parque
// termina en Lugano. No se recorta una parcela de otro mapa al importar.
export function birdWalkPlan(city){
  const {map,land}=city,local=map.source==='local'
  if(!city.survey && !local)return
  const near=(p,x,z)=>len2(p[0]-x,p[1]-z)<.27
  const area=(x,z,u,v)=>map.areas.find(a=>a.kind==='park' &&
    a.points.some(p=>near(p,x,z)) && a.points.some(p=>near(p,u,v)))
  const park=local?area(1694,-946,1762,-913):area(1766.32,-967.7,1757.15,-757.01)
  const play=!local && area(1784.4,-936.82,1799.37,-918.19)
  const street=(name,x,z)=>map.roads.some(r=>r.name===name && r.points.some(p=>near(p,x,z)))
  const plaza=local || street('Calle Mirlo',1413.7,-984.79) && street('Calle Alondra',1396.52,-949.33)
  const plan={}
  if(plaza){
    const [x,z,a]=plan.square=local?[1472,-992,-.046]:[1408.48,-968.01,.108]
    land.platform(x,z,5.23,4.27,a,4.8)
    if(!local)for(const row of awnings)for(const [u,v] of row){
      const point=offset(plan.square,u,v-.46*Math.sign(v),a)
      land.platform(...point,1.15,.85,a,2.38)
    }
  }
  if(park && (local || play)){
    const origin=local?[1724,-930,.035]:[1791.47,-927.8,.05]
    const [x,z,a]=origin,stage=local?[16.8,0]:[-.7,31]
    land.platform(x,z,13.89,8.94,a,local?3.5:9)
    land.platform(...offset(origin,...stage,a),3.7,3.7,a,5.7)
    plan.garden={origin,park,play,stage}
  }
  if(plan.square && plan.garden && (local || street('Calle Perdiz',1766.32,-967.7)))markCrossings(plan,city.net,local)
  return plan
}
