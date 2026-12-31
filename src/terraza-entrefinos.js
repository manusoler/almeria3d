import { forecourtSteps } from './forecourt.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { cafePair, table } from './merenderos.js'
import { M } from './mesh.js'
import { enUrrutia, giroUrrutia } from './paseo-silva.js'
import { freeTable } from './terraza.js'

const puntal=-.485
const blanco=0xfff3dd,rojo=0xbf3236,negro=0x302a2b

function sombrilla(m){
  m.post(puntal,-.123,0,2.737,.024,blanco,M.metal)
  m.post(puntal,.012,0,.071,.162,negro,M.metal)
  const c=[.173,2.792,0],u=-.637,v=1.541,h=2.374
  const p=[[u,h,-1.194],[u,h,1.194],[v,h,1.194],[v,h,-1.194]]
  for(let i=0;i<4;i++){
    const a=p[i],b=p[(i+1)%4]
    m.tri(a,b,c,blanco,M.cloth)
    m.tri(a,c,b,0xeedbc1,M.cloth)
    m.tube(a,c,.013,.024,blanco,M.metal,6)
    m.quad([a[0],h-.133,a[2]],[b[0],h-.133,b[2]],b,a,blanco,M.cloth)
  }
  m.tube([puntal,2.437,0],c,.025,.025,blanco,M.metal,6)
  letters(m,'ENTREFINOS',[v+.009,h-.071,0],[0,-1],.887,.103,rojo)
}

export function* terrazaEntrefinos(world){
  let silla
  const giro=giroUrrutia+.074
  yield* forecourtSteps(world,[...enUrrutia(49.582,6.712),giro],function* (s){
    const {city,m,y,p,h,rect,prop}=s
    for(const v of [-3.519,3.257]){
      // Las dos filas dejan libre el eje del callejón. El puntal
      // se apoya entre la mesa y la pared sin entrar en el local.
      const u=v<0?-.561:-.397
      const suelo=h(u,v)+.048
      m.at(pose(u,suelo,v),()=>{
        m.box(.066,-.077,0,1.409,.146,2.216,0xd3c2b9,M.paving)
        table(m,rojo,0,1,blanco,rojo)
        m.box(-.267,.846,0,.112,.156,.186,blanco,M.paint)
        m.box(-.267,.923,0,.107,.015,.142,negro,M.metal)
        sombrilla(m)
      })
      prop(u+puntal,v,.072,2.717)
      city.addStep(...p(u+.066,v),1.409,2.216,giro,y+suelo)
      rect(u,v,.957,2.036,v<0?1.56:1.04)
      if(v<0)cafePair(city,p(u,v),y+suelo,giro,2,.351)
      else silla=freeTable(city,p(u,v),y+suelo,giro+Math.PI)
      yield
    }
  },7,184)
  return silla
}
