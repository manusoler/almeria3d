import { casasTerriza } from './casas-terriza.js'
import { forecourt } from './forecourt.js'
import { fincasCentro } from './locales-centro.js'
import { along } from './math.js'
import { M } from './mesh.js'
import { papelera } from './mobiliario.js'

const gris=0x424844

// En la banda del antiguo aparcamiento se alternan los grupos de
// estancia y los alcorques. Por detrás queda paso hasta los portales.
function estancia({city,p,at,prop,m,a},d){
  const v=-2.293,q=p(d,v)
  if(city.collision(...q,1.128) || city.net.surface(...q,.535,true))return
  const banco=city.prop('bench',...q,a,.423,.937)
  banco.finish={family:'acero',paint:gris}
  banco.y=city.land.base(...q)+.007
  if(city.collision(...p(d+1.514,v),.531))return
  prop(d+1.514,v,.274,.926)
  at(d+1.514,v,0,()=>papelera(m,0x59645f,gris))
}

function mobiliario(site,l){
  const {p,at,prop,m,a,city,rng}=site
  const libre=(d,v,r)=>!city.collision(...p(d,v),r) && !city.net.surface(...p(d,v),.221,true)
  for(const d of [8.44-l,0,l-8.42]){
    const v=-2.175
    if(!libre(d,v,.512))continue
    const f=city.prop('lamp',...p(d,v),a+Math.PI,.12,6)
    f.finish={family:'acero',paint:gris}
  }
  for(const d of [4.027-l/2,l/2-4.027]){
    const v=-2.435
    if(!libre(d,v,.937))continue
    const arbol=city.prop('tree',...p(d,v),a,.163,4.117+rng()*.897)
    arbol.y=city.land.base(arbol.x,arbol.z)+.004
    arbol.copa='naranjo'
    arbol.anchoCopa=1.255
    arbol.alcorque=true
  }
  estancia(site,l/2+.116)
  for(const v of [-2.006,2.006]){
    const n=Math.floor((2*l-12)/3.425)
    for(let i=0;i<=n;i++){
      const d=(l-6)*(i*2/n-1)
      if(!libre(d,v,.62))continue
      prop(d,v,.081,.838)
      at(d,v,0,()=>{
        m.post(0,-.061,0,.849,.076,gris,M.metal,8,.066)
        m.post(0,.698,0,.051,.07,0xf2eee6,M.metal,8)
        m.post(0,.781,0,.056,.076,gris,M.metal,8,.057)
      })
    }
  }
}

export function* sanLeonardo(world){
  casasTerriza(world.city,fincasCentro(world.city))
  yield
  for(const e of world.city.net.names.get('Calle San Leonardo')?.edges||[]){
    if(!e.sanLeonardo || e.len<32)continue
    const l=e.len/2
    forecourt(world,[...along(e.a,e.b,.5),e.yaw-Math.PI/2],site=>mobiliario(site,l),l+3,154)
    yield
  }
}
