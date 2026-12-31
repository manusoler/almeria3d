import { vuelo } from './escaparates-centro.js'
import { numero, porton } from './huecos-tiendas.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M, UP } from './mesh.js'
import { ejeEduardo, enEduardo as p } from './paseo-eduardo.js'
import { SURFACE } from './terrain.js'

const cal=0xffefcf,yeso=0xf5ddb6,piedra=0xcda879,caoba=0x613424,hierro=0x423738

// Sólo queda la fachada de la antigua sede del periódico. El muro tiene dos
// caras, con sus estribos por dentro, y no ocupa el solar entero.
function casona(city,m){
  const punto=p(45.181,4.841),base=city.land.base(...punto),angulo=ejeEduardo+Math.PI
  const ancho=19.25
  const cota=x=>city.land.base(...offset(punto,x,0,angulo))-base
  city.solid(...punto,ancho,.592,angulo,9.428)
  m.at(pose(punto[0],base,punto[1],angulo),()=>{
    m.box(0,3.911,-.221,ancho,10.971,.441,yeso,M.plaster)
    m.box(0,1.176,-.165,ancho,5.298,.371,0xdac6a8,M.ashlar)
    for(const y of [3.846,4.124,8.874,9.275])
      m.box(0,y,-.066,ancho,.198,.703,piedra,M.marble)
    const columna=5.417
    for(const i of [-1,0,1]){
      const x=columna*i
      porton(m,x,cota(x),2.271,3.494-cota(x),true,caoba,i!==0)
      porton(m,x,4.411,2.035,3.201,true,caoba)
      vuelo(m,x,4.337,i?2.863:3.654,.863,cal,true)
      m.box(x,7.939,.113,2.816,.219,.386,piedra,M.marble)
      m.box(x,8.103,.141,3.023,.149,.456,cal,M.marble)
      if(!i)for(const s of [-1,1]){
        const u=x+s*1.217
        m.box(u,2.067,.159,.265,3.813,.307,piedra,M.marble)
        m.box(u,3.653,.332,.211,.342,.65,caoba,M.iroko)
      }
    }
    for(const i of [-1.5,-.5,.5,1.5]){
      const x=columna*i
      m.box(x,4.08,.099,.302,10.434,.287,piedra,M.marble)
      m.box(x,9.22,.041,.59,.483,.584,cal,M.marble)
      m.box(x,4.433,-.719,.359,9.614,.673,piedra,M.ashlar)
      city.solid(...offset(punto,x,-.733,angulo),.371,.68,angulo,9.327)
    }
    numero(m,1.691,2.434,'6')
    m.box(2.712,1.787,.11,2.251,.748,.153,hierro,M.metal)
    for(const [t,h,k] of [['ANTIGUA SEDE DE',1.939,.169],['LA INDEPENDENCIA',1.662,.245]])
      letters(m,t,[2.712,h,.206],[1,0],2.038,k,cal)
  })
}

function entrada(city,m){
  const punto=p(56.938,5.077),a=ejeEduardo+Math.PI
  const suelo=city.land.base(...punto)
  m.at(pose(punto[0],suelo,punto[1],a),()=>{
    for(const s of [-1,1]){
      const x=s*2.013
      m.box(x,1.361,0,.259,3.837,.394,hierro,M.metal)
      city.solid(...offset(punto,x,0,a),.27,.407,a,3.38)
      for(let i=0;i<5;i++)paño(m,x,.292+.304*i,.213,.231,.12,i%2?cal:0xd6472e,M.paint)
    }
    m.box(0,3.269,0,4.228,.161,.361,hierro,M.metal)
    m.box(0,3.374,.107,1.903,.156,.286,cal,M.lamp)
    m.box(1.302,3.61,.086,.898,.861,.164,0x2354a2,M.metal)
    letters(m,'P',[1.302,3.623,.182],[1,0],.572,.914,cal,null,M.backlit)
  })
  city.fixture(punto,suelo+3.347,.575)
  city.addCeiling(...punto,4.17,.399,a,suelo+3.172,true)
}

function plaza(city,m,x,z,yaw,modelo){
  const q=p(x,z)
  const punto=(u,v)=>{
    const [x,z]=offset(q,u,v,yaw)
    return [x,city.land.triangleHeight(x,z)-.089,z]
  }
  for(const s of [-1,1]){
    const x=1.4325*s
    for(let i=-2;i<2;i++){
      const v=i*1.277,k=v+1.277
      m.quad(punto(x-.041,k),punto(x+.041,k),punto(x+.041,v),punto(x-.041,v),cal,M.stripe,undefined,UP)
    }
  }
  if(modelo==null)return
  const coche=city.prop('parked',...q,yaw,1.26,1.56,modelo)
  coche.padHeight=-.108
}

export function* solarEduardo(world){
  const {city}=world,m=new LandmarkMesh()
  const contorno=[[35.56,4.766],[59.27,5.063],[59.262,17.521],[54.657,17.591],
    [54.817,25.97],[38.65,26.236],[38.09,21.212],[35.568,21.159]]
  city.land.paint(contorno.map(q=>p(...q)),SURFACE.parking)
  casona(city,m)
  entrada(city,m)
  yield
  for(const [i,tipo] of [5,2,null,7,10].entries())
    plaza(city,m,38.816,8.02+i*2.865,ejeEduardo+Math.PI/2,tipo)
  for(const [i,tipo] of [0,null,8,1].entries())
    plaza(city,m,43.866+i*2.865,23.04,ejeEduardo,tipo)
  world.attachLandmark(...p(47.412,13.188),m,23,344,.38)
}
