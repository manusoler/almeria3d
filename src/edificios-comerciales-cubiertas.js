import { pose } from './math.js'
import { frente } from './levante-arquitectura.js'
import { M } from './mesh.js'

// Los lucernarios se orientan con los faldones. La posición y las
// hileras de las grandes cubiertas se han medido sobre la ortofoto.
const cubiertas={
  cepa:[1366.83,-3764.76,.054,5,9,9.127,9.134],
  conforama:[1760.71,-3162.58,.059,1,3,18.212,5.047],
  cemar:[1760.44,-3067.27,.059,2,7,17.221,14.653],
  olula:[1450.73,435.53,-.225,1,11,15.791,3.994]
}

function clima(m,x,z){
  m.box(x,.381,z,2.638,.701,1.421,0xc0c1ba,M.metal,false)
  m.floor(x,.743,z,2.412,1.231,0x555d5b,M.shutter,[0,0,1.6,1.62])
  m.box(x+1.764,.274,z,.96,.32,.659,0xb7bdba,M.metal,false)
}

export function cubiertaComercial(m,b,p,alto,detalle){
  const recinto=b.comercio.recinto
  const plano=cubiertas[recinto]
  if(!plano || b.holes?.length || b.minHeight || b.passages)return false
  m.polygon(p,alto+.036,recinto==='cepa'?0xacb5b7:0xe6e1d3,M.rooftop,5)
  if(!detalle)return true
  for(let i=0;i<p.length;i++){
    const {x,z,w,yaw}=frente(p,i)
    m.at(pose(x,alto,z,yaw),()=>m.box(0,.141,-.064,w,.326,.136,0x939c9e,M.metal,false))
  }
  const [x,z,a,n,t,dx,dz]=plano
  const solar=recinto==='olula',lucernario=recinto==='cepa'
  m.at(pose(x,alto,z,a),()=>{
    for(let i=0;i<n;i++)for(let j=0;j<t;j++){
      const u=(i-(n-1)/2)*dx,v=(j-(t-1)/2)*dz
      const w=solar?14.16:lucernario?1.892:dx*.772
      const d=solar?1.959:lucernario?1.267:1.381
      if(solar){
        m.box(u,.259,v-d*.318,w*.916,.386,.102,0x737e85,M.metal,false)
        m.box(u,.14,v+d*.351,w*.916,.219,.091,0x737e85,M.metal,false)
        m.quad([u-w/2,.196,v+d/2],[u+w/2,.196,v+d/2],[u+w/2,.542,v-d/2],[u-w/2,.542,v-d/2],
          0x263e57,M.photovoltaic,[0,0,13,1])
      }else{
        m.box(u,.177,v,w,.308,d,0xabb2b2,M.metal,false)
        m.floor(u,.346,v,w-.114,d-.113,lucernario?0xd4e1df:0x647882,M.window)
      }
    }
    if(solar){
      for(const v of [-10.138,-4.225,7.043])clima(m,-12.664,v)
    }else if(!lucernario){
      for(const v of [-6.19,-1.23,7.426,12.618])clima(m,-16.381,v)
    }
  })
  return true
}
