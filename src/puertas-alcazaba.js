import { along, distance, heading, offset, pose } from './math.js'
import { M } from './mesh.js'
import { broadleaf } from './forecourt.js'
import { letters } from './lettering.js'
import { accesoLocal, climb, guardiaLocal } from './fortress-plan.js'
import { arcoPaso, corona, lienzo, saetera, verdugada } from './muralla-alcazaba.js'

const hierro=0x392f2a, madera=0x76402b

function porton(m){
  for(let i=0;i<9;i++){
    const u=(i-4)*.157
    m.box(u,1.51,.067,.153,3.151,.115,i%3?madera:0x623624,M.iroko)
    for(const y of [.34,1.47,2.77])m.box(u,y,.179,.043,.043,.049,0xb58a53,M.metal)
  }
  for(const y of [.34,1.47,2.77])m.box(0,y,.137,1.428,.109,.047,hierro,M.metal)
  m.box(.564,1.364,.165,.177,.354,.058,hierro,M.metal)
  m.post(.564,1.273,.248,.197,.025,0xb48a57,M.metal,6)
  for(const s of [-1,1])m.box(.564,1.372+s*.094,.213,.053,.041,.092,hierro,M.metal)
}

// El vano inferior se abre en una torre adelantada de planta casi
// cuadrada. En la de la Justicia hay otro arco dentro del zaguán, a
// media subida, y un alfiz de ladrillo alrededor de la herradura.
function torre(m,city,datos,justicia){
  const {p,yaw,w,d,y,subida}=datos
  const ancho=w/2,fondo=d/2,alto=(justicia?11.8:9.55)+subida*.5
  // El giro del plano aproximado es más cerrado y se hace a la
  // carrera en una sola rampa. Se ensancha también el arco interior.
  const extra=justicia && city.map.source==='local'?.498:0
  const r=justicia?1.83+extra:1.432,retorno=justicia?.469:0
  const paso=r*Math.cos(retorno),pared=justicia?1.095:.924,sala=justicia?2.395+extra:1.917
  const dintel=justicia?3.354:2.561
  const q=(u,v)=>offset(p,u,v,yaw)
  const hueco=fondo-pared,techo=dintel+r+subida+.821
  const umbral=(v,centro,ang)=>{
    const dir=ang?1:-1
    m.at(pose(0,0,v,ang),()=>arcoPaso(m,w,alto,pared,r,centro,retorno))
    for(const s of [-1,1]){
      hiladas(s,v,dir,centro)
      city.solid(...q(s*(ancho+paso)/2,v+dir*pared/2),ancho-paso+.077,pared+.013,yaw,alto+1.4)
    }
    city.addCeiling(...q(0,v+dir*pared/2),2*paso,pared,yaw,y+centro+.467*r)
  }
  function hiladas(s,v,dir,centro){
    // Las hiladas dejan libre el recuadro de la portada.
    const borde=r+(justicia?1.012:.525)
    m.at(pose(0,0,v,dir>0?Math.PI:0),()=>{
      for(let j=1;alto-j*.961>-2.73;j++){
        const h=alto-j*.961,b=h<centro+r+1.03?borde:0
        if(!b && Math.abs(h-alto*.68)<.869)continue
        verdugada(m,s*(ancho+b)/2,h,ancho-b)
      }
    })
  }
  m.at(pose(p[0],y,p[1],yaw),()=>{
    umbral(fondo,dintel,0)
    umbral(-fondo,dintel+subida,Math.PI)
    const placa=-(ancho+r+(justicia?1.012:.525))/2
    m.box(placa,1.741,fondo+.084,.962,.466,.079,0x24534a,M.metal)
    letters(m,justicia?'PUERTA DE':'TORRE DE',[placa,1.832,fondo+.129],[1,0],.851,.14)
    letters(m,justicia?'LA JUSTICIA':'LA GUARDIA',[placa,1.657,fondo+.129],[1,0],.849,.14,0xffdda7)
    if(justicia){
      const c=dintel+subida*.5,radio=1.487+extra
      m.at(pose(0,0,.387),()=>arcoPaso(m,2*sala,techo,.763,radio,c))
      city.addCeiling(...p,2*radio,.76,yaw,y+c+.594)
      for(const s of [-1,1])city.solid(...q(s*(sala+radio)/2,0),sala-radio,.764,yaw,alto)
    }
    for(const s of [-1,1]){
      const giro=-s*Math.PI/2
      city.solid(...q(s*(ancho+sala)/2,0),ancho-sala,hueco*2,yaw,alto+1.4)
      m.at(pose(s*ancho,0,0,giro),()=>{
        lienzo(m,d,-12,alto)
        for(let j=1;alto-j*.961> -7;j++)verdugada(m,0,alto-j*.961,d)
        saetera(m,0,alto*.679,.57,.97)
        for(const lado of [-1,1])for(let j=0;j<alto+6;j++)
          m.box(lado*(fondo-.278),alto-j-.5,.021,j%2?.561:.488,.994,.069,0xedc296,M.ashlar)
      })
      // Testero bajo el arco, entre el camino y el arranque en la roca.
      for(const v of [-1,1])m.at(pose(0,0,v*fondo,v>0?0:Math.PI),()=>{
        m.at(pose(s*(ancho+paso)/2,0,0),()=>lienzo(m,ancho-paso,-12,-4))
      })
      m.at(pose(s*sala,0,0,-giro),()=>{
        lienzo(m,hueco*2,-4,techo,0xe8c49b)
        const z=justicia?1.459:1.171
        m.at(pose(s*z,subida*(fondo-z)/(2*fondo),0),()=>porton(m))
        const h=2.25+subida*.743
        m.box(-s*z,h,.104,.354,.592,.26,hierro,M.metal)
        m.box(-s*z,h,.162,.26,.45,.238,0xffd69a,M.lamp)
        for(const t of [-1,0,1])m.box(-s*z+t*.119,h,.287,.019,.506,.022,hierro,M.metal)
        city.fixture(q(s*(sala-.393),-z),y+h,.936)
      })
      m.at(pose(0,0,s*fondo,s<0?Math.PI:0),()=>{
        saetera(m,0,alto*.68,.648,1.067)
        if(justicia)for(const t of [-1,1])saetera(m,t*2.761,alto*.713,.257,.804)
      })
    }
    m.box(0,techo+.133,0,2*sala,.266,2*hueco,0xcba77b,M.iroko)
    for(let i=-4;i<=4;i++)m.box(0,techo-.106,i*hueco*.216,2*sala,.253,.204,0x552f21,M.iroko)
    m.at(pose(0,alto,0),()=>corona(m,w,d,5,5))
    if(justicia)for(const s of [-1,1]){
      const x=s*(1.911+extra),z=1.179,b=subida*(.5-z/d)
      m.at(pose(x,b-.319,z),()=>broadleaf(m,s+8,1.268))
      city.prop('wall',...q(x,z),yaw,.394,1.89)
    }
  })
}

export function puertasAlcazaba(city,m){
  const plano=city.survey,local=city.map.source==='local'
  for(const justicia of [false,true]){
    const a=plano?climb[justicia?14:4]:accesoLocal[justicia?1:0]
    const b=plano?climb[justicia?16:5]:accesoLocal[justicia?2:1]
    const w=justicia?8.15:7.01,d=justicia?7.6:plano?distance(a,b):guardiaLocal.fondo
    let p=along(a,b,plano?.5:justicia?.278:guardiaLocal.t),yaw=heading(a,b)
    if(!plano && !local){
      const road=city.net.nearest(...p,{walk:true,radius:14,filter:e=>e.road.foot && e.road.width<3.96})
      if(!road)continue
      p=[road.x,road.z]
      yaw=road.e.yaw+(Math.cos(road.e.yaw-yaw)<0?Math.PI:0)
      if(![-1,1].every(s=>city.site(...offset(p,s*(w+2.52)/4,0,yaw),w/2-1.26,d,yaw,0)))continue
    }
    const terreno=v=>city.land.base(...offset(p,0,v,yaw))
    const y=city.land.ascent?justicia?46.415:a[2]:terreno(d/2)
    const salida=city.land.ascent?justicia?48.933:b[2]:terreno(-d/2)
    torre(m,city,{p,yaw,w,d,y,subida:salida-y},justicia)
  }
}
