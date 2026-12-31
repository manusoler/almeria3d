import { forecourtSteps } from './forecourt.js'
import { pose } from './math.js'
import { cafePair, parasol, table } from './merenderos.js'
import { M } from './mesh.js'
import { enUrrutia, giroUrrutia } from './paseo-silva.js'
import { barril } from './terrazas-centro.js'
import { freeTable } from './terraza.js'

const blanco=0xfff8ea,rosa=0xd25f81,vino=0xa11b35

// Dejar el portal del arco entre dos grupos de mesas. El pasillo
// continuo va por el lado de la valla del antiguo Correos.
export function* mesasBambalina(world){
  let silla
  const giro=giroUrrutia+.073
  yield* forecourtSteps(world,[...enUrrutia(47.923,31.769),giro],function* ({m,city,p,y,h,prop,rect}){
    for(const v of [-5.536,-2.631,3.368]){
      // El eje de paso se acerca a la fachada por el extremo norte.
      const u=v<0?-.183:0
      const suelo=h(u,v)+.044
      m.at(pose(u,suelo,v),()=>{
        m.box(0,-.074,0,1.488,.146,2.273,0xd1c1a8,M.paving)
        table(m,blanco,0,1,blanco,v===-2.631?0x822135:null)
        if(v!==-2.631)parasol(m,-.337,0,0,1.154,2.881,blanco)
        m.box(.291,.856,0,.142,.173,.158,vino,M.iroko)
        m.box(.291,.944,0,.144,.012,.144,blanco,M.plaster)
      })
      rect(u,v,1.003,2.108,v>0?1.063:1.591)
      city.addStep(...p(u,v),1.488,2.273,giro,y+suelo)
      if(v>0)silla=freeTable(city,p(u,v),y+suelo,giro+Math.PI)
      else cafePair(city,p(u,v),y+suelo,giro,v<-4?3:2,Math.abs(v),true)
      yield
    }
    const a=-.918,b=7.075
    m.at(pose(a,h(a,b),b),()=>{
      barril(m,0,0,0x965129,0xe29d51)
      m.post(0,1.084,0,.172,.074,vino,M.plaster)
      for(let j=0;j<5;j++){
        const x=.079*Math.sin(j*2.514),z=.08*Math.cos(j*2.514)
        m.tube([0,1.176,0],[x,1.356,z],.005,.006,0x58683f,M.metal,4)
        m.ellipsoid(x,1.365,z,.045,.043,.05,j%2?rosa:blanco,M.cloth,6,4)
      }
    })
    prop(a,b,.352,1.172)
    yield
  },9,174)
  return silla
}
