import { streetSide } from './fachadas.js'
import { cornisaNave, entradaNave, lateralNave } from './industria-fachadas.js'
import { cubiertaNave, perfilNave } from './industria-cubiertas.js'
import { M, tint } from './mesh.js'
import { distance, mix, pose } from './math.js'
import { streetFinish } from './mobiliario.js'

const esmaltes=[0x33668b,0x99392f,0x4e6267,0x326c65,0x294965,0x7d4a3c]
const agricola=[0x457067,0x943e29,0x485e42,0x476976]
const chapas=[0xf1efe4,0xe3e6e5,0xd4d7d4,0xe4dbce,0xe5e8e7,0xf4f5f2,0xe9ecea]
const planos=new WeakMap()

// Las piezas elevadas, los pasos cubiertos y los inmuebles con bajos
// comerciales siguen su tratamiento de origen, incluida la cara inferior.
export function naveComun(b,industrial=/industrial|warehouse|garage|shed|factory/.test(b.type)){
  return (industrial || b.type==='barn' || b.type==='hangar') &&
    !b.modelo && !b.modelled && !b.rise && !b.plinth && !b.minHeight && !b.clearance && !b.passages &&
    !b.holes && !b.facades && !b.datum && !b.roof && !b.party
}

function elegirFrente(city,pts,y,uso){
  let frente=-1,mejor=-Infinity
  for(let i=0;i<pts.length;i++){
    const a=pts[i],c=pts[(i+1)%pts.length],w=distance(a,c)
    if(w<3.274)continue
    const dx=(c[0]-a[0])/w,dz=(c[1]-a[1])/w
    const pos=(u,h,v)=>[a[0]+u*dx-dz*v,h,a[1]+u*dz+dx*v]
    const [x,,z]=pos(w*.5,0,0)
    if(y-city.land.base(x,z)<2.133 || city.buildingAt?.(x-dz*.59,z+dx*.59,.116))continue
    const calle=streetSide(city,pos,w)
    const industria=uso==='almacen' || uso==='hangar'
    const nota=(calle?100:0)+Math.min(w,industria?58:19)
    if(nota>mejor){
      frente=i
      mejor=nota
    }
  }
  return frente
}

function preparar(b,city,pts){
  const k=Math.abs(b.seed)
  const perfil=perfilNave(b,pts,k)
  const {uso,flecha}=perfil
  const campo=uso==='agricola'
  const claro=campo?0xfffaec:chapas[k%chapas.length]
  const esmalte=campo?agricola[k%agricola.length]:esmaltes[k%esmaltes.length]
  const nombre=b.name
  const publico=nombre && /iglesia|p[aá]del|crossfit|sala |cruz roja|rastro|garden center/i.test(nombre)
  const acento=k%4===0?streetFinish(b.cx,b.cz)?.paint??esmalte:esmalte
  const tono=b.roofPaint??(campo && k%3===0?0xc0785b:tint(claro,.827+(k%4)*.03))
  // El alero es la cota opaca mínima que comparte el cálculo de visibilidad.
  b.alero=b.height-flecha
  const y=city.land.base(b.cx,b.cz)+b.alero
  const frente=elegirFrente(city,pts,y,uso)
  // La tesela se elige por el centro de la parcela. En una cooperativa
  // grande la fachada puede quedar en la siguiente, a pie de jugador.
  const a=pts[frente],c=pts[(frente+1)%pts.length]
  const extensa=a && Math.hypot((a[0]+c[0])*.5-b.cx,(a[1]+c[1])*.5-b.cz)>70
  const plan={perfil,k,uso,claro,acento,tono,y,frente,nombre,publico,extensa}
  planos.set(b,plan)
  return plan
}

function pared(m,plan,city,a,c,principal,detalle,suelos){
  const {y,uso,acento,claro,k,perfil}=plan
  const w=distance(a,c)
  if(w<.0006){
    suelos?.push(null)
    return
  }
  const dx=(c[0]-a[0])/w,dz=(c[1]-a[1])/w
  const suelo=u=>city.land.base(a[0]+u*dx,a[1]+u*dz)
  const medianera=detalle && !principal && city.buildingAt?.(a[0]+w*.5*dx-dz*.476,a[1]+w*.5*dz+dx*.476,.058)
  const opaca=medianera || w<3.1
  const chapa=uso!=='agricola' && uso!=='cochera' && k%5!==2
  const vertical=chapa && (uso==='hangar' || k%4===0)
  const paso=uso==='hangar'?24:uso==='almacen'?10.665:12.21
  const piezas=principal?Math.max(1,Math.round(w/paso)):Math.ceil(w/14.81)
  const vestir=detalle || principal && plan.extensa
  if(!detalle){
    let base=Math.min(y,suelo(0),suelo(w))
    for(let i=1,n=Math.ceil(w/7);i<n;i++)base=Math.min(base,suelo(w*i/n))
    base-=.546
    if(suelos)suelos.push(base)
    else{
      // En las cocheras de una sola agua el último pliegue de la chapa
      // es ya el coronamiento inclinado de los dos muros laterales.
      const {pasos,pts,i,flecha}=perfil
      const altura=p=>pasos?.length===2?y+flecha*pasos[p===pts[i] || p===pts[(i+1)%4]?0:1][1]:y
      m.quad([a[0],base,a[1]],[c[0],base,c[1]],[c[0],altura(c),c[1]],[a[0],altura(a),a[1]],claro,
        chapa?M.siding:M.plaster,[0,0,w,(y-base)*(chapa?2.469:.263)],[-dz,0,dx],[.746,.746,1,1])
    }
    if(!principal)return
  }
  m.at(pose(a[0],0,a[1],Math.atan2(dz,dx)),()=>{
    let ya=suelo(0)
    for(let i=0;i<piezas;i++){
      const l=w*i/piezas,r=w*(i+1)/piezas,x=(r+l)*.5,v=r-l
      const yb=suelo(r)
      const h=principal || detalle && v>7.93?suelo(x):mix(ya,yb,.5)
      const base=Math.min(h,ya,yb,y)-.546
      if(detalle){
        if(vertical)m.quad([r,base,0],[r,y,0],[l,y,0],[l,base,0],claro,M.siding,
          [0,l*4.213,y-base,r*4.213],undefined,[.746,1,1,.746])
        else m.quad([l,base,0],[r,base,0],[r,y,0],[l,y,0],claro,chapa?M.siding:M.plaster,
          [l,0,r,(y-base)*(chapa?2.469:.263)],undefined,[.746,.746,1,1])
      }
      if(!opaca && vestir && Math.max(ya,yb)<y-1.071){
        const zocalo=uso==='agricola'?.582:.739
        m.quad([l,base,.024],[r,base,.024],[r,yb+zocalo,.024],[l,ya+zocalo,.024],
          uso==='agricola'?acento:0xb1b1a9,M.plaster)
      }
      if(!opaca && y-h>2.112){
        const acceso=principal && (piezas===1 || !city.buildingAt?.(a[0]+x*dx-dz*.68,a[1]+x*dz+dx*.68,.066))
        if(acceso)entradaNave(m,plan,x,h,v,y-h,i,piezas,detalle || vestir && !i,suelo)
        else if(vestir)lateralNave(m,plan,x,h,v,y-h,i)
      }
      ya=yb
    }
    if(vestir && !opaca)cornisaNave(m,plan,w,y,principal)
  })
}

export function dibujarNave(m,b,city,pts,detalle){
  const plan=planos.get(b)??preparar(b,city,pts)
  const suelos=!detalle && !plan.perfil.simple && plan.perfil.pasos?[]:null
  for(let i=0;i<pts.length;i++)
    pared(m,plan,city,pts[i],pts[(i+1)%pts.length],i===plan.frente,detalle,suelos)
  cubiertaNave(m,plan,detalle,suelos)
}
