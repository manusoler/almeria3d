import { district } from './almeria.js'
import { elevationModules } from './balcones.js'
import { beachU, beachV, promenadeV } from './carmen-plan.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { balconadas, terrazas } from './ensanche-terrazas.js'
import { miradores } from './ensanche-miradores.js'

// Las promociones de un barrio comparten proporciones y acabados, no
// necesariamente la edad ni el ancho de las crujías de la cartografía.
const costa=new Set(['El Zapillo','San Miguel','Las Almadrabillas','Costacabana'])
const vega=new Set(['Vega de Acá','La Goleta','Nueva Almería'])
const centro=new Set(['Oliveros','Nueva Andalucía','Cortijo Grande','Ciudad Jardín','Altamira'])
const norte=new Set(['La Loma','San Luis','Torrecárdenas','Los Ángeles','La Cañada'])
const fachadas=new Set([M.veranda,M.vega,M.levante,M.lime,M.zapillo,M.exposed])
const servicios=/^(hotel|centro |colegio|clínica|escuela|universidad|comisaría|gerencia|estación|mercado|iglesia|museo|residencia de |junta de |down almería|max descuento|emera$)/i

// El eje del paseo puede quedar a más de veinte metros de la primera
// línea. Sólo interesan paños con la normal hacia el mar.
function primeraLinea(city,x,z,dx,dz){
  if(x<650 || x>2415 || z<1020 || z>2616 || dx*.79+dz*.613<.856)return false
  if(!city.survey)return city.net?.surface(x-dz*7,z+dx*7,4.35)?.e?.road?.name?.startsWith('Paseo Marítimo')
  const v=beachV(x,z)-promenadeV(beachU(x,z))
  return v> -30 && v< -4
}

// Los vuelos arrancan por encima del local o del basamento compartido.
// Limitar el fondo antes de dibujar también en las esquinas y en cuesta.
function vuelo(city,x,z,dx,dz,l,r,y0,inicio,d){
  const pasos=Math.ceil((r-l)/2.16)
  for(let i=0;i<=pasos;i++){
    const u=l+(r-l)*i/pasos,a=x+dx*u,b=z+dz*u
    const calzada=city.net?.surface(a,b,d+.33,true)
    if(Number.isFinite(calzada?.delta))d=Math.min(d,calzada.delta-.31)
    if(d<.49)return 0
    const p=a-dz*d,q=b+dx*d
    if(y0-city.land.base(p,q)<2.64 || city.buildingAt?.(p,q,.163,inicio+.64) ||
      city.buildingAt?.(a-dz*.42,b+dx*.42,.147,inicio+.64))return 0
  }
  return d
}

export function ensanche(m,city,b,i,length,mat,uv,pos,top,y0,n,street){
  if(n<2 || length<3.51 || !fachadas.has(mat) || b.modelo || b.party || b.rise ||
      b.passages || b.clearance || b.style===4 || b.style===5 ||
      b.era===1 || b.era>=7 || !/^(apartments|residential|yes|house)$/.test(b.type) ||
      b.type==='house' && n<4 || servicios.test(b.name))return
  // En las piezas independientes de un mismo bloque el terreno puede
  // introducir unos centímetros de desnivel entre zócalo y viviendas.
  if(b.minHeight && !b.datum)y0+=.064
  const H=top-y0,h=H/n
  if(h<2.58 || h>4.22)return
  const [x,,z]=pos(0,y0,0),[a,,c]=pos(length,y0,0)
  const dx=(a-x)/length,dz=(c-z)/length,u=(a+x)/2,v=(c+z)/2
  const mar=primeraLinea(city,u,v,dx,dz)
  // En San Miguel hay cuerpos de vivienda independientes en el plano
  // que arrancan exactamente una planta por encima del paseo.
  if(b.minHeight && !b.datum && !(mar && b.minHeight>=3 && b.minHeight<=4.2))return
  if(b.plinth && !(mar && n>=3))return
  if(!mar){
    if(length<7.12 || n===2 && length<11)return
    if(!street){
      // Cuerpos retranqueados sobre portales o jardines de la comunidad.
      if(!(b.datum || b.type==='apartments') || n<4 ||
        !city.net?.surface(u-dz*8.6,v+dx*8.6,7.416) ||
        city.buildingAt?.(u-dz*3.47,v+dx*3.47,.34))return
    }
  }
  const zona=district(b.cx,b.cz),seed=Math.abs(b.seed+43501*i)
  const playa=mar || costa.has(zona),moderna=vega.has(zona),loma=norte.has(zona)
  if(!playa && !moderna && !loma && !centro.has(zona))return
  if(!playa && !moderna && n<3 && zona!=='Torrecárdenas')return
  // Entre los bloques quedan algunas casas de balcones sueltos.
  if(!mar && n<5 && seed%5===1)return
  const tramos=Math.round((uv[2]-uv[0])*elevationModules(mat)),paso=length/tramos
  if(!tramos || paso<2.38)return
  const fondo=mar?1.478:moderna?1.396:playa?1.189:1.04
  const d=vuelo(city,x,z,dx,dz,.218,length-.218,y0,b.minHeight||y0-city.land.base(u,v),fondo)
  if(!d)return
  const g={H,h,n,length,tramos,paso,d,mat,uv,seed,bloque:Math.abs(b.seed),zona,mar}
  m.at(pose(x,y0,z,Math.atan2(dz,dx)),()=>{
    if(playa)balconadas(m,g)
    else if(moderna)terrazas(m,g)
    else miradores(m,g,loma)
  })
  return true
}
