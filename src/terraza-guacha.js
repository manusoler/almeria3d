import { forecourtSteps } from './forecourt.js'
import { cafePair, table } from './merenderos.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { freeTable } from './terraza.js'

// Las sillas se abordan desde la calle. Nivelar los pies de cada mesa
// por separado deja libre el centro incluso en la parte más estrecha.
export function* terrazaGuacha(world,cafe){
  const angulo=Math.atan2(cafe.dz,cafe.dx),giro=-Math.PI*.5
  // En la esquina baja la diferencia entre el borde del velador y
  // la calle supera un peldaño. Nivelar sólo esa banda del pavimento y
  // mantener una pendiente longitudinal entre las dos plataformas.
  const centro=offset(cafe.wall,-2.241,1.173,angulo)
  const {land}=world.city
  land.platform(...centro,1.122,2.533,angulo+giro,1.741,land.base(...centro),v=>.054*v)
  let asiento
  yield* forecourtSteps(world,[...cafe.wall,angulo],({m,city,h,p,y,rect})=>{
    for(const u of [-3.519,-.962]){
      const v=.879
      const nivel=h(u,v)+.074
      m.at(pose(u,nivel,v,giro),()=>{
        m.box(-.255,-.137,0,2.023,.278,2.483,0x897060,M.iroko)
        table(m,0x584c48,0,1,0x363335,0x363637)
      })
      const libre=u<-2
      city.addStep(...p(u,v+.255),2.483,2.023,angulo,y+nivel)
      rect(u,v,2.026,.918,libre?1.007:1.596)
      if(libre)asiento=freeTable(city,p(u,v),y+nivel,angulo+giro)
      else cafePair(city,p(u,v),y+nivel,angulo+giro,3,2.879,true)
    }
  },7,137)
  return asiento
}
