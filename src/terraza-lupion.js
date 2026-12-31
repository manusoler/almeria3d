import { platosTosta } from './cherigan.js'
import { forecourtSteps } from './forecourt.js'
import { pose } from './math.js'
import { cafePair, parasol, table } from './merenderos.js'
import { M } from './mesh.js'
import { freeTable } from './terraza.js'

function mesa(site,u,v,bebida){
  const {m,p,h,y,a,city,rect}=site
  const nivel=h(u,v)+.044
  m.at(pose(u,nivel,v),()=>{
    m.box(0,-.146,0,2.351,.295,2.269,0xd1bb93,M.paving)
    parasol(m,.699,0,0,1.494,3.151,bebida==='zumo'?0xb54635:0x235786)
    table(m,0x18477d,0,1,0x373230)
    if(bebida)platosTosta(m,true)
    else m.box(0,.847,0,.172,.177,.138,0xb73329,M.metal)
  })
  city.addStep(...p(u,v),2.351,2.269,a,y+nivel)
  rect(u,v,.918,2.026,bebida?1.007:1.596)
  rect(u+.699,v,.091,.091,3.15)
  if(bebida)return freeTable(city,p(u,v),y+nivel,a,{order:'tomate',bebida})
  cafePair(city,p(u,v),y+nivel,a,5,3.731,true)
}

export function* veladoresMasnou(world,origen){
  // El paso de la plaza queda al sur de las mesas. A los asientos
  // se entra por el lado libre de cada sombrilla.
  const sillas={}
  yield* forecourtSteps(world,origen,site=>{
    sillas.cafe=mesa(site,-8.756,-7.759,'cafe')
    sillas.zumo=mesa(site,-13.852,-7.866,'zumo')
    mesa(site,-18.076,-7.942)
  },22,202)
  return sillas
}
