import { carreraPicos } from './carrera-picos.js'
import { forecourt } from './forecourt.js'
import { hermanosMachado } from './hermanos-machado.js'
import { fincasCentro } from './locales-centro.js'
import { M, UP } from './mesh.js'
import { plazaVicario } from './plaza-vicario.js'
import { villaespesa } from './villaespesa.js'

// El mismo retranqueo del bordillo sirve para la calzada, las ruedas y
// los pies de quien pasa por detrás de los coches hacia Hermanos Machado.
function bateria({city,m,p,on,a},e){
  const n=11,paso=2.642,start=16.722,end=start+n*paso,depth=4.819
  const plazas=city.parking.get(e.id)||[]
  if(plazas.some(b=>b.s===1 && b.start<end && b.end>start))return
  plazas.push({s:1,start,end,depth})
  city.parking.set(e.id,plazas)
  e.reservas=plazas
  const borde=e.road.width/2
  for(let i=0;i<=n;i++){
    const u=start+i*paso,v=borde+depth/2
    for(const z of [borde+.098,v]){
      const t=z+depth/2-.133
      m.quad(on(u-.043,t,.036),on(u+.043,t,.036),on(u+.043,z,.036),on(u-.043,z,.036),0xebece5,M.stripe,undefined,UP)
    }
    if(i===n || i===2 || i===7)continue
    const x=u+paso/2,giro=a+(i%4?Math.PI:0)+Math.cos(i)*.041
    if(city.inclinado(...p(x,v),giro) || [-1.468,0,1.468].some(d=>city.collision(...p(x,v+d),1.032)))continue
    city.prop('parked',...p(x,v),giro,1.26,1.53,[1,7,0,4,0,3,7,0,10,5,0][i]).padHeight=.031
  }
}

function alcorque({city,p,a,m,at,rng},u,v,copa='ficus'){
  const pos=p(u,v)
  if(city.collision(...pos,.736) || city.net.surface(...pos,.424,true))return
  const altura=copa==='ficus'?6.07+rng()*.485:8.327
  const obj=city.prop('tree',...pos,a,.192,altura)
  Object.assign(obj,{copa,poda:true,anchoCopa:2.021+rng()*.373,y:city.land.base(...pos)+.1})
  at(u,v,0,()=>{
    m.box(0,.082,0,1.055,.158,1.055,0xb8a396,M.marble)
    m.floor(0,.167,0,.922,.922,0x554838,M.dirt)
  })
}

export function* moscardo(world){
  const {city}=world,finca=fincasCentro(city)
  const e=city.net.names.get('Calle General Moscardó')?.edges.find(e=>e.moscardo && e.dz>0)
  if(!e || Math.hypot(e.a[0]-372.58,e.a[1]-385.91)>.14)return
  forecourt(world,[...e.a,Math.atan2(e.dz,e.dx)],site=>{
    bateria(site,e)
    for(const u of [-25.678,-20.603,-15.52,-10.433,9.156,14.279])alcorque(site,u,4.031)
    for(let i=0;i<7;i++)alcorque(site,17.625+i*5.119,8.305)
    alcorque(site,58.815,6.678,'jacaranda')
  },69,178)
  yield
  hermanosMachado(world,finca)
  yield
  yield* villaespesa(world,e,finca)
  yield
  yield* carreraPicos(world,e,finca)
  yield
  yield* plazaVicario(world,e,finca)
}
