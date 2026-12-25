import { ejesParcela } from './industria-cubiertas.js'
import { area, clamp, mix, normal } from './math.js'
import { M, tint } from './mesh.js'

// El eje u sigue las raspas. En v alternan los canales bajos y las
// cumbreras. Se corta también por cada vértice, incluidos los del patio.
export function parral(b,land,r,detalle){
  const pts=area(b.points)>0?b.points.slice().reverse():b.points
  const {i,dx,dz,v0,d}=ejesParcela(pts)
  const [x,z]=pts[i]
  const local=([a,c])=>[(a-x)*dx+(c-z)*dz,(a-x)*dz-(c-z)*dx-v0]
  const global=([u,v])=>[x+dx*u+dz*(v+v0),z+dz*u-dx*(v+v0)]
  const anillos=[pts,...(b.holes||[]).map(h=>area(h)<0?h.slice().reverse():h)]
  const partes=2*Math.max(1,Math.round(d/(7.25+r()*1.08)))
  const modulo=d/partes
  const luz=detalle?18:39
  const cresta=Math.min(6.6,b.height)
  const desnivel=Math.min(modulo*.273,.773+r()*.172,cresta*.214)
  const libre=b.passages?land.base(b.cx,b.cz)+b.clearance:null
  const lados=[],niveles=new Set()
  for(let j=0;j<=partes;j++)niveles.add(j*modulo)
  for(const [k,anillo] of anillos.entries()){
    const puntos=anillo.map(local)
    for(let i=0;i<puntos.length;i++){
      const a=puntos[i],f=puntos[(i+1)%puntos.length]
      const du=f[0]-a[0],dv=f[1]-a[1],l=Math.hypot(du,dv)
      if(l<1e-5)continue
      niveles.add(a[1])
      lados.push({a,f,du,dv,l,patio:k>0,inicio:anillo[i],fin:anillo[(i+1)%anillo.length]})
    }
  }
  const cotas=[...niveles].sort((a,b)=>a-b)
  const filas=cotas.filter((v,j)=>!j || v-cotas[j-1]>1e-6)
  function perfil(v){
    const t=v/(modulo*2)
    return cresta-desnivel*Math.abs(2*(t-Math.floor(t))-1)
  }
  function techo(p){
    const [u,v]=global(p)
    const y=land.base(u,v)+perfil(p[1])
    return [u,libre==null?y:Math.max(libre+.366,y),v]
  }
  return {lados,filas,global,local,modulo,luz,techo,libre,cresta,desnivel}
}

function recortar(u,poly,sgn){
  const out=[]
  let a=poly.at(-1),d=(a[0]-u)*sgn
  for(const b of poly){
    const q=(b[0]-u)*sgn
    if(d*q<0)out.push([u,mix(a[1],b[1],d/(d-q))])
    if(q>=0)out.push(b)
    a=b;d=q
  }
  return out
}

function lamina(m,p,techo,color){
  if(p.length<3 || area(p)<1e-7)return
  const puntos=p.map(techo)
  const n=normal(puntos[0],puntos[1],puntos.at(-1))
  const k=m.n
  for(let i=0;i<p.length;i++){
    m.vertex(puntos[i],n,color,M.film,p[i][0],p[i][1])
    if(i>1)m.index(k,k+i-1,k+i)
  }
}

// Barrido par-impar en cada franja, de modo que una concavidad o un
// hueco puedan producir dos o más faldones independientes en la fila.
// Las particiones longitudinales evitan atravesar el terreno en la Vega.
export function plastico(m,{lados,filas,luz,modulo,techo},color){
  for(let j=1;j<filas.length;j++){
    const v=filas[j-1],w=filas[j],medio=(v+w)/2,cortes=[]
    for(const {a,f,du,dv} of lados){
      if((a[1]<medio)===(f[1]<medio))continue
      const u=t=>a[0]+du*clamp((t-a[1])/dv,0,1)
      cortes.push({u:u(medio),a:[u(v),v],b:[u(w),w]})
    }
    cortes.sort((a,b)=>a.u-b.u)
    const franja=Math.floor(medio/modulo)
    const tono=tint(color,[1,.955,.981,.936][franja%4])
    for(let i=1;i<cortes.length;i+=2){
      const a=cortes[i-1],b=cortes[i]
      const p=[a.a]
      if(b.a[0]-a.a[0]>1e-7)p.push(b.a)
      p.push(b.b)
      if(b.b[0]-a.b[0]>1e-7)p.push(a.b)
      const min=Math.min(a.a[0],a.b[0]),max=Math.max(b.a[0],b.b[0])
      for(let u=Math.floor(min/luz)*luz;u<max;u+=luz){
        let s=u<=min?p:recortar(u,p,1)
        if(u+luz<max)s=recortar(u+luz,s,-1)
        lamina(m,s,techo,tono)
      }
    }
  }
}

// Los testeros comparten exactamente los quiebros del plástico. Las
// paredes largas siguen los mismos cortes u que los dos faldones.
export function cortesPared({a,f,du,dv},{filas,luz}){
  const cortes=[0,1]
  if(Math.abs(dv)>1e-7)for(const v of filas){
    const t=(v-a[1])/dv
    if(t>0 && t<1)cortes.push(t)
  }
  const min=Math.min(a[0],f[0]),max=Math.max(a[0],f[0])
  for(let u=(1+Math.floor(min/luz))*luz;u<max;u+=luz)cortes.push((u-a[0])/du)
  cortes.sort((a,b)=>a-b)
  return cortes.filter((t,i)=>!i || t-cortes[i-1]>1e-7)
}
