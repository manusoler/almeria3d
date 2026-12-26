import { esquinaTerriza } from './esquina-terriza.js'
import { centroSalud } from './centro-salud.js'
import { casasTerriza } from './casas-terriza.js'
import { forecourt } from './forecourt.js'
import { fincasCentro } from './locales-centro.js'
import { along } from './math.js'
import { M, UP } from './mesh.js'
import { papelera } from './mobiliario.js'

const gris=0x424844

// En la banda del antiguo aparcamiento se alternan los grupos de
// estancia y los alcorques. Por detrás queda paso hasta los portales.
function estancia({city,p,at,prop,m,a},d){
  const v=2.331,q=p(d,v)
  if(city.collision(...q,1.128) || city.net.surface(...q,.535,true))return
  const banco=city.prop('bench',...q,a+Math.PI,.423,.937)
  banco.finish={family:'acero',paint:gris}
  banco.y=city.land.base(...q)+.007
  if(city.collision(...p(d+1.514,v),.531))return
  prop(d+1.514,v,.274,.926)
  at(d+1.514,v,0,()=>papelera(m,0x59645f,gris))
}

function alcorque({city,p,a,on,m,rng},d){
  const v=2.437
  const arbol=city.prop('tree',...p(d,v),a,.163,4.117+rng()*.897)
  Object.assign(arbol,{y:city.land.base(arbol.x,arbol.z)+.007,copa:'naranjo',anchoCopa:1.168+rng()*.196})
  for(const [w,r,h,c,mat] of [[1.363,.464,.018,gris,M.ashlar],[1.257,.346,.031,0x684d39,M.dirt]]){
    for(let i=-1;i<1;i++){
      const l=d+w*i,x=l+w
      m.quad(on(l,v+r,h),on(x,v+r,h),on(x,v-r,h),on(l,v-r,h),c,mat,[0,0,.84,.57],UP)
    }
  }
  for(const s of [-1,1]){
    const x=d+s*.289
    m.tube(on(x,v,.019),on(x,v,1.477),.031,.031,0xbc8a58,M.iroko,6)
    for(let i=0;i<3;i++){
      const u=d+s*(.516+i*.256)
      m.ellipsoid(...on(u,v,.16),.213,.147+rng()*.113,.248,i%2?0x405e2b:0x5b8136,M.grass,6,3)
    }
  }
  m.tube(on(d-.328,v,1.234),on(d+.328,v,1.234),.043,.043,0xbf905c,M.iroko,5)
}

function mobiliario(site,l){
  const {p,at,prop,m,a,city}=site
  const libre=(d,v,r)=>!city.collision(...p(d,v),r) && !city.net.surface(...p(d,v),.221,true)
  for(const d of [8.44-l,0,l-8.42]){
    const v=2.233
    if(!libre(d,v,.512))continue
    const f=city.prop('lamp',...p(d,v),a,.12,6)
    f.finish={family:'leonardo',paint:gris}
  }
  // En la acera de la Compañía de María hay una franja clara con
  // naranjos y bancos. Los bolardos protegen la acera estrecha de enfrente.
  for(const u of [-.516,.514]){
    const d=l*u
    if(libre(d,2.437,.951))alcorque(site,d)
  }
  estancia(site,-l*.516+3.667)
  estancia(site,l*.514-3.667)
  const v=-1.978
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

export function* sanLeonardo(world){
  const finca=fincasCentro(world.city)
  casasTerriza(world.city,finca)
  yield
  centroSalud(world.city,finca)
  esquinaTerriza(world.city,finca)
  yield
  for(const e of world.city.net.names.get('Calle San Leonardo')?.edges||[]){
    if(!e.sanLeonardo || e.len<32)continue
    const l=e.len/2
    forecourt(world,[...along(e.a,e.b,.5),e.yaw-Math.PI/2],site=>mobiliario(site,l),l+3,154)
    yield
  }
}
