import { fincasCentro } from './locales-centro.js'
import { contorno, frente, volumen } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { letters } from './lettering.js'
import { offset, pose } from './math.js'

const tinta=0x323d40,marfil=0xf2e5d4,piedra=0xc6aa91,cristal=0x7d939a

// Las cuatro salidas del paseo están dibujadas como edificios, con un
// tramo de ventilación ciego detrás y un vestíbulo de cristal hacia el andén.
function cristalera(m,w,h,base,detalle,puerta,centro=0){
  const n=Math.ceil(w/1.215)
  for(let i=0;i<=n;i++)m.box((i/n-.5)*w,h*.5,.014,.056,h+.03,.053,tinta,M.metal)
  m.box(0,base+2.06,.023,w,.068,.067,tinta,M.metal)
  if(!detalle)return
  for(const t of [.848,1.321])
    m.box(0,base+t,.041,w,.044,.027,0xe3eada,M.plaster)
  if(puerta){
    const ancho=Math.min(2.115,w+2*centro)
    for(const s of [-1,1])m.box(centro+.124*s,base+1.049,.101,.032,.484,.085,marfil,M.chrome)
    m.box(centro,base+2.324,.05,ancho,.432,.075,0x1b528e,M.metal)
    letters(m,'P  RAMBLA',[centro,base+2.324,.093],[1,0],ancho-.157,.245,marfil,null,M.backlit)
  }
}

function escalera(m,b,city,detalle){
  const ancha=b.ancha,altura=b.height
  return volumen(m,b,city,marfil,({i,w,wall,base,low})=>{
    const fondo=ancha===false || ancha==null && i>=2 && i<=4
    wall(-w/2,w/2,low,altura,fondo?piedra:cristal,fondo?M.ashlar:M.window)
    if(!fondo){
      const puerta=ancha?i===14:i===7
      m.box(0,base-.162,.019,w,.548,.064,piedra,M.ashlar)
      cristalera(m,w,altura-.071,base,detalle,puerta,ancha?0:w*.5)
    }else if(w>1.17){
      m.box(0,1.654,.041,w-.212,1.613,.089,tinta,M.metal)
      if(detalle)for(let k=0;k<14;k++)
        m.box(0,.923+.112*k,.119,w-.26,.054,.096,0x8e9795,M.metal)
    }
    m.box(0,altura-.08,.071,w+.153,.157,.194,tinta,M.metal)
  },altura,ancha===false?0x948e83:cristal)
}

// Las dos fuentes que flanquean San Juan Bosco tienen un tramo de
// escalera dentro. El cristal y el zócalo comparten su huella en el mapa.
function accesoFuente(m,b,city,detalle){
  const p=contorno(b),i=b.puerta
  const {x,z,w,yaw}=frente([p[i],p[(i+(b.fondo>8?2:1))%p.length]],0)
  const [u,v]=offset([x,z],0,-b.fondo/2,yaw)
  const h=city.land.base(x,z),d=b.fondo
  m.at(pose(u,h,v,yaw),()=>{
    m.box(0,1.048,0,w,2.731,d,cristal,M.window)
    m.box(0,-.038,0,w+.107,.452,d+.079,piedra,M.marble)
    m.box(0,2.473,0,w+.224,.179,d+.23,tinta,M.metal)
    for(const s of [-1,1]){
      m.at(pose(s*w/2,0,0,-s*Math.PI/2),()=>cristalera(m,d,2.434,0,detalle))
      m.at(pose(0,0,s*d/2,s>0?0:Math.PI),()=>cristalera(m,w,2.434,0,detalle,s>0 && (d<4 || d>8)))
    }
  })
  return true
}

export function escalerasRambla(city){
  const finca=fincasCentro(city)
  for(const [x,z,ancha] of [[552.92,-232.79],[527.26,-163.95],[525.56,-240.56],[501.95,-175.89],
    [552.51,-344.36,true],[559.96,-344.36,false],[545.06,-344.36,false]]){
    const b=finca(x,z)
    if(b)Object.assign(b,{modelo:escalera,ancha,height:ancha==null?2.846:2.914})
  }
  for(const [x,z,puerta,fondo] of [[545.98,-263.69,3,8.805],[550.15,-294.48,0,6.531],[550.76,-298.84,1,2.222]]){
    const b=finca(x,z)
    if(b)Object.assign(b,{modelo:accesoFuente,puerta,fondo,height:2.557})
  }
}
